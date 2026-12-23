import type { LevelId } from '@/features/game/data';

export type LetterState = 'idle' | 'correct' | 'wrong' | 'passed';

export type CategoryIcon =
  | 'everyday' | 'food' | 'travel' | 'business' | 'genz'
  | 'home' | 'family' | 'animals' | 'health' | 'school' | 'shopping'
  | 'emotions' | 'nature' | 'sports' | 'tech' | 'society' | 'science'
  | 'academic' | 'abstract' | 'law' | 'exam' | 'writing' | 'campus' | 'reading';
export type Tone = 1 | 2 | 3 | 4 | 5;

export type Category = {
  id: string;
  name: string;
  subtitle: string;
  icon: CategoryIcon;
  tone: Tone;
  difficulty: 'Kolay' | 'Orta' | 'Zor';
  /** Seviye kimliği (A1…C1, YDS, IELTS, TOEFL, EXTRA) ve kısa etiketi (A1, YDS, Ekstra). */
  level: string;
  levelLabel: string;
  /** Havuzdaki kelime sayısı ve öğrenme durumu (aralıklı tekrar). */
  total: number;
  mastered: number;
  learning: number;
  stars: 0 | 1 | 2 | 3;
};

export type DashboardData = {
  level: { number: number; name: string; xp: number; xpForNext: number };
  streakDays: number;
  dailyGoal: { done: number; target: number };
  stats: { games: number; words: number; accuracy: number };
  lastRound: { categoryId: string; categoryName: string; letters: LetterState[]; score: number } | null;
  /** Günlük tekrar: bugün vadesi gelen, yarın gelecek ve şimdiye kadar görülen kelime sayısı. */
  review: { due: number; tomorrow: number; seen: number };
  /** Seviye başına öğrenilen / toplam kelime. */
  levelMastery: Record<LevelId, { mastered: number; learning: number; total: number }>;
  categories: Category[];
};

export type DashboardStatus = 'loading' | 'error' | 'ready';
