import type { LetterState } from '@/features/dashboard/types';
import { getCategory, wordKey, type CategoryDef, type RoundDef, type Word } from '@/features/game/data';

/**
 * Aralıklı tekrar (Leitner kutuları). SAF modül: React, depolama, saat yok; tarih ve rastgelelik dışarıdan gelir.
 *
 * Her kelimenin bir kutusu vardır. Doğru cevap kelimeyi bir üst kutuya taşır, yanlış ya da pas 1. kutuya indirir.
 * Kutu ne kadar yüksekse kelime o kadar geç tekrar sorulur: 1, 3, 7, 14, 30 gün.
 * 3. kutuya ulaşan kelime "öğrenildi" sayılır: en az bir kez, aradan gün geçtikten sonra doğru hatırlanmıştır.
 */

export type WordMemory = {
  /** Kutu: 1–5. */
  b: number;
  /** Sıradaki tekrar günü (YYYY-MM-DD, yerel). */
  d: string;
  /** Son görülme (ms). Cihazlar arası birleştirmede yenisi kazanır. */
  t: number;
  /** Kaç kez soruldu. */
  n: number;
};
export type Memory = Record<string, WordMemory>;
export type Outcome = 'correct' | 'hinted' | 'wrong';
export type WordStatus = 'new' | 'learning' | 'mastered';

/** Kutu → gün aralığı. */
export const INTERVALS = [0, 1, 3, 7, 14, 30] as const;
export const MAX_BOX = 5;
export const MASTERED_BOX = 3;

export const addDays = (date: string, days: number) => {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
};

/** Tek bir cevabın kelimenin hafızasına etkisi. */
export function review(prev: WordMemory | undefined, outcome: Outcome, today: string, now: number): WordMemory {
  let b: number;
  if (outcome === 'wrong') b = 1;
  else if (outcome === 'hinted') b = Math.max(1, Math.min(prev?.b ?? 1, 2));
  // İlk görüşte bilinen kelime 2. kutudan başlar: biliyor ama kalıcılığı henüz kanıtlanmadı.
  else b = prev ? Math.min(prev.b + 1, MAX_BOX) : 2;
  return { b, d: addDays(today, INTERVALS[b]), t: now, n: (prev?.n ?? 0) + 1 };
}

export const statusOf = (m: WordMemory | undefined): WordStatus =>
  !m ? 'new' : m.b >= MASTERED_BOX ? 'mastered' : 'learning';

export const isDue = (m: WordMemory | undefined, today: string) => !!m && m.d <= today;

/** Harf durumu → tekrar sonucu. Hiç sorulmayan (süre bitti) harfler hafızaya yazılmaz. */
export function outcomeFor(state: LetterState, hinted: boolean): Outcome | null {
  if (state === 'correct') return hinted ? 'hinted' : 'correct';
  if (state === 'wrong' || state === 'passed') return 'wrong';
  return null;
}

/** Tur bitince: oynanan kelimelerin hafızasını günceller. */
export function applyRound(
  memory: Memory,
  words: Word[],
  letters: LetterState[],
  hints: number[],
  today: string,
  now: number
): { memory: Memory; mastered: number; toReview: number } {
  const next = { ...memory };
  let mastered = 0;
  let toReview = 0;
  words.forEach((w, i) => {
    const outcome = outcomeFor(letters[i], (hints[i] ?? 0) > 0);
    if (!outcome) return;
    const key = wordKey(w);
    const before = statusOf(next[key]);
    next[key] = review(next[key], outcome, today, now);
    if (before !== 'mastered' && statusOf(next[key]) === 'mastered') mastered++;
    if (outcome === 'wrong') toReview++;
  });
  return { memory: next, mastered, toReview };
}

/** İki hafıza kaydını birleştirir: her kelimede en son görülen kazanır (değişmeli, tekrar uygulanabilir). */
export function mergeMemory(a: Memory, b: Memory): Memory {
  const out: Memory = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const cur = out[k];
    if (!cur || v.t > cur.t || (v.t === cur.t && v.b > cur.b)) out[k] = v;
  }
  return out;
}

type Rng = () => number;
const shuffle = <T,>(xs: T[], rng: Rng) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * Bir harf için aday sıralaması: vadesi gelenler (en eski önce) → yeni kelimeler (karışık)
 * → öğrenilmekte olanlar (vadesi yakın önce) → öğrenilmişler (karışık).
 */
function rank(cands: Word[], memory: Memory, today: string, rng: Rng): Word[] {
  const due: Word[] = [];
  const fresh: Word[] = [];
  const learning: Word[] = [];
  const mastered: Word[] = [];
  for (const w of shuffle(cands, rng)) {
    const m = memory[wordKey(w)];
    if (isDue(m, today)) due.push(w);
    else if (!m) fresh.push(w);
    else if (m.b < MASTERED_BOX) learning.push(w);
    else mastered.push(w);
  }
  const byDue = (x: Word, y: Word) => memory[wordKey(x)].d.localeCompare(memory[wordKey(y)].d);
  return [...due.sort(byDue), ...fresh, ...learning.sort(byDue), ...mastered];
}

/** Kategori turu: her harfe havuzdan bir kelime. Önce tekrar zamanı gelenler, sonra yeniler. */
export function buildRound(category: CategoryDef, memory: Memory, today: string, rng: Rng = Math.random): RoundDef {
  const words = AZ.map((L) => {
    const cands = category.pool.filter((w) => w.letter === L);
    return rank(cands, memory, today, rng)[0];
  });
  return { id: category.id, name: category.name, words };
}

export const REVIEW_ID = 'review';
export const REVIEW_NAME = 'Günlük tekrar';

/** Tur kimliğinden görünen ad (kategori ya da Günlük tekrar). */
export const roundName = (id: string) => (id === REVIEW_ID ? REVIEW_NAME : getCategory(id)?.name);

/**
 * Günlük tekrar turu: tüm kategorilerden vadesi gelen kelimeler. Vadesi gelen kelime olmayan harflere
 * öğrenilmekte olan kelimeler, o da yoksa oynanmış kategorilerden yeni kelimeler gelir; tur hep 26 harftir.
 */
export function buildReviewRound(
  categories: CategoryDef[],
  memory: Memory,
  today: string,
  playedIds: string[],
  rng: Rng = Math.random
): RoundDef {
  const all = new Map<string, Word>();
  for (const c of categories) for (const w of c.pool) if (!all.has(`${w.letter}:${wordKey(w)}`)) all.set(`${w.letter}:${wordKey(w)}`, w);
  const played = new Set(playedIds);
  const fromPlayed = new Set<string>();
  for (const c of categories) if (played.has(c.id)) for (const w of c.pool) fromPlayed.add(`${w.letter}:${wordKey(w)}`);

  const words = AZ.map((L) => {
    const cands = [...all.entries()].filter(([k]) => k.startsWith(`${L}:`));
    const seen = cands.filter(([, w]) => memory[wordKey(w)]).map(([, w]) => w);
    const seenRanked = rank(seen, memory, today, rng);
    const first = seenRanked[0];
    const m = first ? memory[wordKey(first)] : undefined;
    if (first && (isDue(m, today) || (m && m.b < MASTERED_BOX))) return first;
    const freshPlayed = cands.filter(([k, w]) => fromPlayed.has(k) && !memory[wordKey(w)]).map(([, w]) => w);
    if (freshPlayed.length) return shuffle(freshPlayed, rng)[0];
    return first ?? shuffle(cands.map(([, w]) => w), rng)[0];
  });
  return { id: REVIEW_ID, name: REVIEW_NAME, words };
}

/** Bugün tekrar zamanı gelmiş kelime sayısı. */
export const dueCount = (memory: Memory, today: string) => Object.values(memory).filter((m) => m.d <= today).length;

/** Yarın (bugün dahil değil) vadesi gelecek kelime sayısı. */
export const dueTomorrow = (memory: Memory, today: string) => {
  const t = addDays(today, 1);
  return Object.values(memory).filter((m) => m.d === t).length;
};

/** Bir kelime listesindeki öğrenme durumu (aynı kelime iki kez sayılmaz). */
export function masteryOf(words: Word[], memory: Memory) {
  const keys = new Set(words.map(wordKey));
  let mastered = 0;
  let learning = 0;
  for (const k of keys) {
    const s = statusOf(memory[k]);
    if (s === 'mastered') mastered++;
    else if (s === 'learning') learning++;
  }
  return { mastered, learning, total: keys.size };
}
