/// <reference types="jest" />
import { importGuest, mergeSync } from '@/features/progress/merge';
import { emptyProgress, normalize, type Progress } from '@/features/progress/types';

const p = (over: Partial<Progress>): Progress => ({ ...emptyProgress(), today: { date: '2026-12-14', rounds: 0 }, ...over });

const phone = p({
  xp: 300, games: 5, correctTotal: 90, answeredTotal: 110, pace: 'fast', updatedAt: 200,
  best: { everyday: 200, food: 120 }, stars: { everyday: 3, food: 1 }, solved: { everyday: 26, food: 14 },
  streak: { days: 4, lastDate: '2026-12-14' }, today: { date: '2026-12-14', rounds: 2 },
  lastRound: { categoryId: 'food', letters: [], score: 120, playedAt: 2000 },
});
const cloud = p({
  xp: 250, games: 4, correctTotal: 80, answeredTotal: 100, pace: 'relaxed', updatedAt: 100,
  best: { everyday: 180, genz: 90 }, stars: { everyday: 2, genz: 1 }, solved: { everyday: 24, genz: 12 },
  streak: { days: 3, lastDate: '2026-12-13' }, today: { date: '2026-12-13', rounds: 3 },
  lastRound: { categoryId: 'genz', letters: [], score: 90, playedAt: 1000 },
});

describe('mergeSync (aynı hesabın iki kopyası)', () => {
  test('değişmeli ve tekrar uygulanabilir', () => {
    expect(mergeSync(phone, cloud)).toEqual(mergeSync(cloud, phone));
    const m = mergeSync(phone, cloud);
    expect(mergeSync(m, m)).toEqual(m);
    expect(mergeSync(m, cloud)).toEqual(m);
  });

  test('sayaçlar ve rekorlar maksimum, hiçbir kategori kaybolmaz', () => {
    const m = mergeSync(phone, cloud);
    expect(m.xp).toBe(300);
    expect(m.games).toBe(5);
    expect(m.best).toEqual({ everyday: 200, food: 120, genz: 90 });
    expect(m.stars).toEqual({ everyday: 3, food: 1, genz: 1 });
    expect(m.solved).toEqual({ everyday: 26, food: 14, genz: 12 });
  });

  test('seri, bugün, son tur ve ayarlar en yeni kayıttan', () => {
    const m = mergeSync(phone, cloud);
    expect(m.streak).toEqual({ days: 4, lastDate: '2026-12-14' });
    expect(m.today).toEqual({ date: '2026-12-14', rounds: 2 });
    expect(m.lastRound?.categoryId).toBe('food');
    expect(m.pace).toBe('fast');
  });
});

describe('importGuest (misafir → hesap, bir kez)', () => {
  test('sayaçlar toplanır, rekorlar maksimum', () => {
    const m = importGuest(cloud, phone);
    expect(m.xp).toBe(550);
    expect(m.games).toBe(9);
    expect(m.correctTotal).toBe(170);
    expect(m.answeredTotal).toBe(210);
    expect(m.best.everyday).toBe(200);
    expect(m.best.genz).toBe(90);
  });

  test('aynı gün oynanan turlar toplanır', () => {
    const a = p({ games: 1, today: { date: '2026-12-14', rounds: 1 } });
    const g = p({ games: 2, today: { date: '2026-12-14', rounds: 2 } });
    expect(importGuest(a, g).today.rounds).toBe(3);
  });

  test('boş misafir hesabı değiştirmez', () => {
    expect(importGuest(cloud, p({}))).toBe(cloud);
  });
});

test('normalize eski kayıtları tamamlar', () => {
  const old = normalize({ xp: 10, lastRound: { categoryId: 'x', letters: [], score: 1 } as never });
  expect(old.updatedAt).toBe(0);
  expect(old.lastRound?.playedAt).toBe(0);
  expect(old.streak).toEqual({ days: 0, lastDate: null });
});
