import type { LetterState } from '@/features/dashboard/types';
import type { Word } from './data';

/**
 * Oyunun saf mantığı: React yok, zaman yok. Test edilebilir ve ekrandan bağımsız.
 */

export const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');

export const isCorrect = (word: Word, input: string) => {
  const v = norm(input);
  return v.length > 0 && word.answers.some((a) => norm(a) === v);
};

/** Kelime harfle başlıyorsa "ile başlar", değilse (X gibi) "harfini içerir". */
export const ruleText = (word: Word) =>
  norm(word.answers[0])[0] === word.letter.toLowerCase() ? `${word.letter} ile başlar` : `${word.letter} harfini içerir`;

/** Sıradaki açık harf (bekleyen ya da pas geçilmiş), döngüsel. Yoksa -1. */
export function nextOpen(states: LetterState[], from: number) {
  for (let k = 1; k <= states.length; k++) {
    const j = (from + k) % states.length;
    if (states[j] === 'idle' || states[j] === 'passed') return j;
  }
  return -1;
}

/** İpucu: her seviyede 2 harf daha açılır; boşluklar korunur. */
export function maskAnswer(answer: string, hintLevel: number) {
  let shown = 0;
  return answer
    .split('')
    .map((ch) => (ch === ' ' ? ' ' : shown++ < hintLevel * 2 ? ch.toUpperCase() : '_'))
    .join(' ');
}

export const maxHints = (answer: string) => Math.max(0, Math.ceil((norm(answer).length - 1) / 2) - 1);

export const SCORE = { correct: 10, hinted: 5, hintCost: 5, streakStep: 2, streakCap: 5 } as const;

/** Doğru cevap puanı: ipucu kullanıldıysa yarısı + seri bonusu (en fazla +10). */
export const pointsFor = (hinted: boolean, streak: number) =>
  (hinted ? SCORE.hinted : SCORE.correct) + Math.min(streak - 1, SCORE.streakCap) * SCORE.streakStep;

/** Tüm harfler cevaplandıysa kalan sürenin yarısı bonus. */
export const timeBonus = (states: LetterState[], secondsLeft: number) =>
  states.every((s) => s === 'correct' || s === 'wrong') ? Math.floor(secondsLeft / 2) : 0;

export const starsFor = (correct: number, total: number): 0 | 1 | 2 | 3 => {
  const r = correct / total;
  return r === 1 ? 3 : r >= 0.75 ? 2 : r >= 0.5 ? 1 : 0;
};

/** Seviye eğrisi: n. seviyeden n+1'e geçmek n × 120 XP ister. */
export const LEVEL_NAMES = ['Çaylak', 'Meraklı', 'Kelime Avcısı', 'Konuşkan', 'Akıcı', 'Usta', 'Efsane'];
export function levelFromXp(totalXp: number) {
  let n = 1;
  let need = 120;
  let xp = totalXp;
  while (xp >= need) {
    xp -= need;
    n++;
    need = n * 120;
  }
  return { number: n, name: LEVEL_NAMES[Math.min(n - 1, LEVEL_NAMES.length - 1)], xp, xpForNext: need };
}
