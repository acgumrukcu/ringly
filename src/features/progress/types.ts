import type { LetterState } from '@/features/dashboard/types';
import type { Pace, Word } from '@/features/game/data';
import type { Memory } from '@/features/learning/srs';

export type Stars = 0 | 1 | 2 | 3;

export type Progress = {
  xp: number;
  games: number;
  correctTotal: number;
  answeredTotal: number;
  pace: Pace;
  best: Record<string, number>;
  stars: Record<string, Stars>;
  solved: Record<string, number>;
  lastRound: { categoryId: string; letters: LetterState[]; score: number; playedAt: number } | null;
  streak: { days: number; lastDate: string | null };
  today: { date: string; rounds: number };
  /** Kelime hafızası (aralıklı tekrar): kelime anahtarı → kutu ve tekrar günü. */
  words: Memory;
  /** Son yerel değişiklik (ms). Ayarlar gibi "son yazan kazanır" alanları için. */
  updatedAt: number;
};

export type RoundResult = {
  /** Çevrimdışı tekrar gönderimlerde aynı turun iki kez yazılmaması için. */
  clientId: string;
  categoryId: string;
  letters: LetterState[];
  points: number;
  bonus: number;
  correct: number;
  wrong: number;
  empty: number;
  stars: Stars;
  pace: Pace;
  playedAt: number;
  levelBefore: number;
  newBest: boolean;
  /** Bu turda oynanan 26 kelime (sonuç ekranı için; buluta gönderilmez). */
  words: Word[];
  /** Bu turda "öğrenildi" düzeyine çıkan ve tekrar kutusuna düşen kelime sayısı. */
  learned: { mastered: number; toReview: number };
};

export const localDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const emptyProgress = (): Progress => ({
  xp: 0,
  games: 0,
  correctTotal: 0,
  answeredTotal: 0,
  pace: 'normal',
  best: {},
  stars: {},
  solved: {},
  lastRound: null,
  streak: { days: 0, lastDate: null },
  today: { date: localDate(), rounds: 0 },
  words: {},
  updatedAt: 0,
});

/** Eski sürümlerden (alan eksik) gelen veriyi tamamlar. */
export const normalize = (p: Partial<Progress> | null | undefined): Progress => {
  const base = emptyProgress();
  if (!p) return base;
  return {
    ...base,
    ...p,
    lastRound: p.lastRound ? { ...p.lastRound, playedAt: p.lastRound.playedAt ?? 0 } : null,
    streak: { ...base.streak, ...p.streak },
    today: { ...base.today, ...p.today },
    words: p.words ?? {},
    updatedAt: p.updatedAt ?? 0,
  };
};
