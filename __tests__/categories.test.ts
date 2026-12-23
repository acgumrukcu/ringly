/// <reference types="jest" />
import { CATEGORIES, LEVELS } from '../src/features/game/data';
import { norm } from '../src/features/game/engine';
import { POOLS } from '../src/features/game/words';

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

describe('kategoriler', () => {
  it('kimlikler benzersiz', () => {
    const ids = CATEGORIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('her seviyede en az iki kategori var', () => {
    for (const l of LEVELS) {
      const n = CATEGORIES.filter((c) => c.level === l.id).length;
      expect([l.id, n >= (l.group === 'extra' ? 1 : 2)]).toEqual([l.id, true]);
    }
  });

  it.each(CATEGORIES.map((c) => [c.id, c] as const))('%s: geçerli kelime havuzu', (_, c) => {
    // İlk 26 kelime A–Z sırasında (her harfe garanti bir kelime)
    expect(c.pool.slice(0, 26).map((w) => w.letter)).toEqual(AZ);
    for (const w of c.pool) {
      const main = norm(w.answers[0]);
      const letter = w.letter.toLowerCase();
      // Halka kuralı: kelime harfle başlar ya da o harfi içerir
      expect([w.letter, main, main.includes(letter)]).toEqual([w.letter, main, true]);
      expect(w.meaning.trim().length).toBeGreaterThan(1);
      for (const a of w.answers) expect(norm(a).length).toBeGreaterThan(1);
    }
    // Aynı kategoride aynı kelime iki kez olmasın
    const mains = c.pool.map((w) => norm(w.answers[0]));
    expect(new Set(mains).size).toBe(mains.length);
    // Havuz: en az 100 kelime, her harfte en az bir kelime
    expect([c.id, c.pool.length >= 100]).toEqual([c.id, true]);
  });

  it('ek havuzlarda bilinmeyen kategori kimliği yok, tekrar eden satır yok', () => {
    const ids = new Set(CATEGORIES.map((c) => c.id));
    for (const [id, rows] of Object.entries(POOLS)) {
      expect([id, ids.has(id)]).toEqual([id, true]);
      const keys = rows.map((r) => norm(r.replace(/^[A-Z]:/, '').split('|')[0].split('/')[0]));
      const dups = keys.filter((k, i) => keys.indexOf(k) !== i);
      expect([id, dups]).toEqual([id, []]);
      for (const r of rows) expect([id, r, /^([A-Z]:)?[^|]+\|[^|]+$/.test(r)]).toEqual([id, r, true]);
    }
  });
});
