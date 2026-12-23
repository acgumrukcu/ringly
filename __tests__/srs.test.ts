/// <reference types="jest" />
import { CATEGORIES, getCategory, wordKey } from '../src/features/game/data';
import {
  addDays,
  applyRound,
  buildReviewRound,
  buildRound,
  dueCount,
  masteryOf,
  mergeMemory,
  review,
  statusOf,
  type Memory,
} from '../src/features/learning/srs';

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const T = '2026-12-20';
const rng = () => 0;

describe('kutular', () => {
  it('ilk görüşte doğru: 2. kutu, 3 gün sonra', () => {
    expect(review(undefined, 'correct', T, 1)).toEqual({ b: 2, d: '2026-12-23', t: 1, n: 1 });
  });
  it('yanlış: 1. kutu, yarın', () => {
    expect(review({ b: 4, d: T, t: 0, n: 3 }, 'wrong', T, 1)).toMatchObject({ b: 1, d: '2026-12-21' });
  });
  it('ipuçlu doğru kelimeyi ilerletmez', () => {
    expect(review({ b: 3, d: T, t: 0, n: 3 }, 'hinted', T, 1).b).toBe(2);
  });
  it('arayla iki kez doğru = öğrenildi; kutu 5te durur', () => {
    let m = review(undefined, 'correct', T, 1);
    expect(statusOf(m)).toBe('learning');
    m = review(m, 'correct', m.d, 2);
    expect(statusOf(m)).toBe('mastered');
    for (let i = 0; i < 5; i++) m = review(m, 'correct', m.d, 3 + i);
    expect(m.b).toBe(5);
  });
  it('ay ve yıl geçişleri', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2027-02-27', 2)).toBe('2027-03-01');
  });
});

describe('tur kurma', () => {
  const cat = getCategory('everyday')!;

  it('her harfe bir kelime, A–Z sırasında', () => {
    const r = buildRound(cat, {}, T, rng);
    expect(r.words.map((w) => w.letter)).toEqual(AZ);
  });

  it('vadesi gelen kelime aynı harfteki yenilerden önce gelir', () => {
    const due = cat.pool.filter((w) => w.letter === 'B').at(-1)!;
    const mem: Memory = { [wordKey(due)]: { b: 2, d: T, t: 1, n: 1 } };
    expect(buildRound(cat, mem, T, rng).words[1]).toBe(due);
  });

  it('öğrenilmiş kelime, yeni kelime varken seçilmez', () => {
    const bs = cat.pool.filter((w) => w.letter === 'B');
    const mem: Memory = Object.fromEntries(bs.slice(1).map((w) => [wordKey(w), { b: 4, d: '2027-01-30', t: 1, n: 3 }]));
    expect(buildRound(cat, mem, T, rng).words[1]).toBe(bs[0]);
  });

  it('tekrar turu: vadesi gelenleri toplar, yine 26 harf', () => {
    const w = getCategory('animals')!.pool.find((x) => x.letter === 'C')!;
    const mem: Memory = { [wordKey(w)]: { b: 1, d: '2026-12-19', t: 1, n: 1 } };
    const r = buildReviewRound(CATEGORIES, mem, T, ['everyday'], rng);
    expect(r.words).toHaveLength(26);
    expect(r.words[2]).toBe(w);
    expect(r.words.map((x) => x.letter)).toEqual(AZ);
  });
});

describe('tur sonu ve birleştirme', () => {
  it('pas ve yanlış tekrara düşer; süre bittiği için sorulmayan harf yazılmaz', () => {
    const r = buildRound(getCategory('food')!, {}, T, rng);
    const letters = AZ.map((_, i) => (i < 20 ? 'correct' : i < 22 ? 'wrong' : i < 23 ? 'passed' : 'idle')) as any;
    const out = applyRound({}, r.words, letters, Array(26).fill(0), T, 5);
    expect(Object.keys(out.memory)).toHaveLength(23);
    expect(out.toReview).toBe(3);
    expect(dueCount(out.memory, addDays(T, 1))).toBe(3);
  });

  it('iki cihaz: her kelimede son görülen kazanır, sıra fark etmez', () => {
    const a: Memory = { x: { b: 3, d: '2026-12-25', t: 10, n: 4 }, y: { b: 1, d: T, t: 1, n: 1 } };
    const b: Memory = { x: { b: 1, d: '2026-12-21', t: 20, n: 5 }, z: { b: 2, d: T, t: 3, n: 1 } };
    expect(mergeMemory(a, b)).toEqual(mergeMemory(b, a));
    expect(mergeMemory(a, b).x.t).toBe(20);
    expect(Object.keys(mergeMemory(a, b)).sort()).toEqual(['x', 'y', 'z']);
  });

  it('öğrenme durumu aynı kelimeyi bir kez sayar', () => {
    const cat = getCategory('everyday')!;
    const k = wordKey(cat.pool[0]);
    const m = masteryOf([cat.pool[0], cat.pool[0]], { [k]: { b: 3, d: T, t: 1, n: 2 } });
    expect(m).toEqual({ mastered: 1, learning: 0, total: 1 });
  });
});
