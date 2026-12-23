import { CATEGORIES, getLevel, LEVELS, type LevelId } from '@/features/game/data';
import { dueCount, dueTomorrow, masteryOf, roundName } from '@/features/learning/srs';
import { levelFromXp } from '@/features/game/engine';
import { DAILY_GOAL, useHydrated, useProgress } from '@/features/progress/store';
import * as React from 'react';
import type { DashboardData, DashboardStatus } from './types';

export type DemoState = 'loading' | 'error' | 'empty' | undefined;

const localDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/**
 * Ekranın tek veri kaynağı: kayıtlı ilerlemeden türetilir. Her zaman bir `status` döner.
 * `demo` parametresi tasarım kontrolü içindir: ringly:///?demo=loading|error|empty
 */
export function useDashboard(demo?: DemoState) {
  const p = useProgress();
  const hydrated = useHydrated();
  const [retryAt, setRetryAt] = React.useState(0);

  const status: DashboardStatus =
    demo === 'loading' || !hydrated ? 'loading' : demo === 'error' && retryAt === 0 ? 'error' : 'ready';

  const data: DashboardData = React.useMemo(() => {
    const empty = demo === 'empty';
    const today = localDate();
    const yesterday = localDate(new Date(Date.now() - 864e5));
    const streakAlive = p.streak.lastDate === today || p.streak.lastDate === yesterday;
    const lastName = !empty && p.lastRound ? roundName(p.lastRound.categoryId) : undefined;
    const memory = empty ? {} : p.words;
    const levelMastery = {} as DashboardData['levelMastery'];
    for (const l of LEVELS) levelMastery[l.id] = masteryOf(CATEGORIES.filter((c) => c.level === l.id).flatMap((c) => c.pool), memory);
    return {
      level: levelFromXp(empty ? 0 : p.xp),
      streakDays: empty || !streakAlive ? 0 : p.streak.days,
      dailyGoal: { done: empty || p.today.date !== today ? 0 : p.today.rounds, target: DAILY_GOAL },
      stats: empty
        ? { games: 0, words: 0, accuracy: 0 }
        : { games: p.games, words: p.correctTotal, accuracy: p.answeredTotal ? p.correctTotal / p.answeredTotal : 0 },
      lastRound:
        lastName && p.lastRound
          ? { categoryId: p.lastRound.categoryId, categoryName: lastName, letters: p.lastRound.letters, score: p.lastRound.score }
          : null,
      review: {
        due: dueCount(memory, today),
        tomorrow: dueTomorrow(memory, today),
        seen: Object.keys(memory).length,
      },
      levelMastery,
      categories: CATEGORIES.map((c) => ({
        id: c.id,
        name: c.name,
        subtitle: c.subtitle,
        icon: c.icon,
        tone: c.tone,
        difficulty: getLevel(c.level).difficulty,
        level: c.level,
        levelLabel: getLevel(c.level).label,
        ...masteryOf(c.pool, memory),
        stars: empty ? 0 : (p.stars[c.id] ?? 0),
      })),
    };
  }, [p, demo]);

  return { status, data, pace: p.pace, retry: () => setRetryAt(Date.now()) };
}
