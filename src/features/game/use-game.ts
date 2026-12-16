import type { LetterState } from '@/features/dashboard/types';
import { finishRound, type RoundResult } from '@/features/progress/store';
import { playSfx, prepareSfx } from '@/features/sound/sfx';
import * as Haptics from 'expo-haptics';
import * as React from 'react';
import { AppState } from 'react-native';
import type { CategoryDef } from './data';
import { isCorrect, maxHints, nextOpen, pointsFor, SCORE, timeBonus } from './engine';

type Feedback = { kind: 'correct' | 'wrong'; text: string } | null;

type GameState = {
  states: LetterState[];
  hints: number[];
  index: number;
  points: number;
  streak: number;
  feedback: Feedback;
};

type Action =
  | { type: 'submit'; input: string; category: CategoryDef }
  | { type: 'pass' }
  | { type: 'hint'; category: CategoryDef }
  | { type: 'advance' };

const init = (n: number): GameState => ({
  states: Array<LetterState>(n).fill('idle'),
  hints: Array<number>(n).fill(0),
  index: 0,
  points: 0,
  streak: 0,
  feedback: null,
});

function reducer(s: GameState, a: Action): GameState {
  const locked = s.feedback !== null;
  switch (a.type) {
    case 'submit': {
      if (locked || !a.input.trim()) return s;
      const word = a.category.words[s.index];
      const states = [...s.states];
      if (isCorrect(word, a.input)) {
        const streak = s.streak + 1;
        const gain = pointsFor(s.hints[s.index] > 0, streak);
        states[s.index] = 'correct';
        return { ...s, states, streak, points: s.points + gain, feedback: { kind: 'correct', text: `Doğru! +${gain}` } };
      }
      states[s.index] = 'wrong';
      return { ...s, states, streak: 0, feedback: { kind: 'wrong', text: `Doğrusu: ${word.answers[0]}` } };
    }
    case 'pass': {
      if (locked) return s;
      const states = [...s.states];
      states[s.index] = 'passed';
      return { ...s, states, streak: 0, index: nextOpen(states, s.index) };
    }
    case 'hint': {
      const word = a.category.words[s.index];
      if (locked || s.hints[s.index] >= maxHints(word.answers[0])) return s;
      const hints = [...s.hints];
      hints[s.index]++;
      return { ...s, hints, points: Math.max(0, s.points - SCORE.hintCost) };
    }
    case 'advance': {
      const n = nextOpen(s.states, s.index);
      return { ...s, feedback: null, index: n === -1 ? s.index : n };
    }
  }
}

/** Son kaç saniyede tık sesi çalar; son `URGENT_FROM` saniyede daha tiz tık. */
const TICK_FROM = 10;
const URGENT_FROM = 3;

/** Doğru cevaptan sonra / yanlıştan sonra (doğrusunu okuyabilmek için) bekleme. */
const ADVANCE_MS = { correct: 650, wrong: 1500 } as const;

/**
 * Bir turun tüm durumu: harfler, puan, süre. Ekran yalnızca bunu okur ve eylemleri çağırır.
 * Süre, uygulama arka plana gidince durur.
 */
export function useGame(category: CategoryDef, totalSeconds: number, onFinish: (r: RoundResult) => void) {
  const [s, dispatch] = React.useReducer(reducer, category.words.length, init);
  const [secondsLeft, setSecondsLeft] = React.useState(totalSeconds);

  const remainingMs = React.useRef(totalSeconds * 1000);
  const startedAt = React.useRef(Date.now());
  const finished = React.useRef(false);
  const latest = React.useRef({ s, secondsLeft });
  latest.current = { s, secondsLeft };

  const finish = React.useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    const { s: st, secondsLeft: left } = latest.current;
    onFinish(finishRound(category.id, st.states, st.points, timeBonus(st.states, left)));
  }, [category.id, onFinish]);

  // Tur başlangıcı: sesleri hazırla ve kısa bir başlama sesi çal.
  React.useEffect(() => {
    prepareSfx();
    playSfx('start');
  }, []);

  // Saat: 250ms'de bir kalan süreyi hesapla; arka planda dur.
  // Son saniyelerde geri sayım sesi + dokunsal; süre bitince bitiş sesi.
  React.useEffect(() => {
    let paused = false;
    let lastSecond = -1;
    const msLeft = () => remainingMs.current - (Date.now() - startedAt.current);
    const id = setInterval(() => {
      if (paused || finished.current) return;
      const left = Math.max(0, Math.ceil(msLeft() / 1000));
      if (left === lastSecond) return;
      lastSecond = left;
      setSecondsLeft(left);
      if (left <= 0) {
        playSfx('timeUp');
        finish();
        return;
      }
      if (left <= TICK_FROM) playSfx(left <= URGENT_FROM ? 'tickUrgent' : 'tick');
      if (left <= 5) Haptics.selectionAsync().catch(() => {});
    }, 250);
    const sub = AppState.addEventListener('change', (st) => {
      if (st !== 'active' && !paused) {
        remainingMs.current = msLeft();
        paused = true;
      } else if (st === 'active' && paused) {
        startedAt.current = Date.now();
        paused = false;
      }
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [finish]);

  // Geri bildirim → ses + dokunsal + kısa bekleme → sıradaki harf.
  React.useEffect(() => {
    if (!s.feedback) return;
    playSfx(s.feedback.kind);
    Haptics.notificationAsync(
      s.feedback.kind === 'correct' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error
    ).catch(() => {});
    const t = setTimeout(() => dispatch({ type: 'advance' }), ADVANCE_MS[s.feedback.kind]);
    return () => clearTimeout(t);
  }, [s.feedback]);

  // Açık harf kalmadıysa tur biter.
  React.useEffect(() => {
    if (!s.feedback && nextOpen(s.states, s.index) === -1) finish();
  }, [s.feedback, s.states, s.index, finish]);

  return {
    ...s,
    word: category.words[s.index],
    locked: s.feedback !== null,
    secondsLeft,
    totalSeconds,
    canHint: s.hints[s.index] < maxHints(category.words[s.index].answers[0]),
    submit: (input: string) => dispatch({ type: 'submit', input, category }),
    pass: () => dispatch({ type: 'pass' }),
    hint: () => dispatch({ type: 'hint', category }),
  };
}
