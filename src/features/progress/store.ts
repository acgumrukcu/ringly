import { starsFor, levelFromXp } from '@/features/game/engine';
import type { Pace, RoundDef } from '@/features/game/data';
import { applyRound } from '@/features/learning/srs';
import type { LetterState } from '@/features/dashboard/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as React from 'react';
import { emptyProgress, localDate, normalize, type Progress, type RoundResult } from './types';

export type { Progress, RoundResult } from './types';

/**
 * Oyuncu ilerlemesi: tek modül-seviyesi depo + AsyncStorage kalıcılığı.
 * Bileşenler `useProgress()` ile okur, yalnızca eylemlerle yazar.
 *
 * Sahip (owner): 'guest' ya da bir kullanıcı id'si. Her sahibin ayrı anahtarı vardır;
 * misafir anahtarı ilk sürümle aynıdır (güncelleyen oyuncunun ilerlemesi kaybolmaz).
 * Bulut eşitlemesi bu dosyada DEĞİL, sync.ts'te; buradan yalnızca olay yayınlanır.
 */

export const DAILY_GOAL = 3;
export type Owner = 'guest' | { userId: string };

const GUEST_KEY = 'ringly.progress.v1';
const keyFor = (o: Owner) => (o === 'guest' ? GUEST_KEY : `${GUEST_KEY}:${o.userId}`);

let owner: Owner = 'guest';
let state: Progress = emptyProgress();
let hydrated = false;
let lastResult: RoundResult | null = null;
const listeners = new Set<() => void>();
const roundListeners = new Set<(r: RoundResult) => void>();
const changeListeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

function write(next: Progress, key = keyFor(owner)) {
  AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {});
}

/** Yerel bir değişiklik: kaydet, ekranları güncelle, eşitlemeye haber ver. */
function set(next: Progress) {
  state = { ...next, updatedAt: Date.now() };
  emit();
  write(state);
  changeListeners.forEach((l) => l());
}

export async function readStored(o: Owner): Promise<Progress> {
  try {
    const raw = await AsyncStorage.getItem(keyFor(o));
    return normalize(raw ? (JSON.parse(raw) as Partial<Progress>) : null);
  } catch {
    return emptyProgress();
  }
}

/** Etkin sahibi değiştirir (giriş / çıkış) ve onun kaydını yükler. */
export async function switchOwner(next: Owner) {
  owner = next;
  hydrated = false;
  emit();
  state = await readStored(next);
  hydrated = true;
  emit();
}

/** Eşitlemenin birleştirilmiş sonucu: updatedAt'e dokunmadan yaz, olay yayınlama. */
export function replaceFromSync(next: Progress) {
  state = next;
  write(next);
  emit();
}

/** Misafir kaydını boşalt (hesaba aktarıldıktan sonra, iki kez aktarılmasın). */
export async function clearGuest() {
  await AsyncStorage.removeItem(GUEST_KEY).catch(() => {});
}

export async function clearOwner(o: Owner) {
  await AsyncStorage.removeItem(keyFor(o)).catch(() => {});
}

export const getState = () => state;
export const getOwner = () => owner;

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Tüm ilerlemeyi döner (referans yalnızca değişince yenilenir). Türetilmiş değerler için useMemo kullan. */
export function useProgress(): Progress {
  return React.useSyncExternalStore(subscribe, () => state, () => state);
}

export const useHydrated = () => React.useSyncExternalStore(subscribe, () => hydrated, () => hydrated);

/** sync.ts dinler: her yerel değişiklik / her bitmiş tur. */
export const onLocalChange = (l: () => void) => {
  changeListeners.add(l);
  return () => changeListeners.delete(l);
};
export const onRoundFinished = (l: (r: RoundResult) => void) => {
  roundListeners.add(l);
  return () => roundListeners.delete(l);
};

export const setPace = (pace: Pace) => set({ ...state, pace });

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** Tur bitince bir kez çağrılır; sonucu kaydeder ve sonuç ekranı için saklar. */
export function finishRound(
  round: RoundDef,
  letters: LetterState[],
  hints: number[],
  points: number,
  bonus: number
): RoundResult {
  const categoryId = round.id;
  const correct = letters.filter((l) => l === 'correct').length;
  const wrong = letters.filter((l) => l === 'wrong').length;
  const total = points + bonus;
  const stars = starsFor(correct, letters.length);
  const today = localDate();
  const yesterday = localDate(new Date(Date.now() - 864e5));
  const playedAt = Date.now();
  const learned = applyRound(state.words, round.words, letters, hints, today, playedAt);

  const streakDays =
    state.streak.lastDate === today ? state.streak.days : state.streak.lastDate === yesterday ? state.streak.days + 1 : 1;

  lastResult = {
    clientId: newId(),
    categoryId,
    letters,
    points,
    bonus,
    correct,
    wrong,
    empty: letters.length - correct - wrong,
    stars,
    pace: state.pace,
    playedAt,
    levelBefore: levelFromXp(state.xp).number,
    newBest: total > (state.best[categoryId] ?? 0),
    words: round.words,
    learned: { mastered: learned.mastered, toReview: learned.toReview },
  };

  set({
    ...state,
    xp: state.xp + total,
    games: state.games + 1,
    correctTotal: state.correctTotal + correct,
    answeredTotal: state.answeredTotal + correct + wrong,
    best: { ...state.best, [categoryId]: Math.max(state.best[categoryId] ?? 0, total) },
    stars: { ...state.stars, [categoryId]: Math.max(state.stars[categoryId] ?? 0, stars) as 0 | 1 | 2 | 3 },
    solved: { ...state.solved, [categoryId]: Math.max(state.solved[categoryId] ?? 0, correct) },
    lastRound: { categoryId, letters, score: total, playedAt },
    words: learned.memory,
    streak: { days: streakDays, lastDate: today },
    today: { date: today, rounds: state.today.date === today ? state.today.rounds + 1 : 1 },
  });
  const r = lastResult;
  roundListeners.forEach((l) => l(r));
  return r;
}

export const getLastResult = () => lastResult;
export const getXp = () => state.xp;
