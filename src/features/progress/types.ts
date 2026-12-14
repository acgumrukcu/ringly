import type { LetterState } from '@/features/dashboard/types';
import type { Pace } from '@/features/game/data';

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
    updatedAt: p.updatedAt ?? 0,
  };
};
