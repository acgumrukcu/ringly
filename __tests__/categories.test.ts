/// <reference types="jest" />
import { CATEGORIES, LEVELS } from '../src/features/game/data';
import { norm } from '../src/features/game/engine';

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

  it.each(CATEGORIES.map((c) => [c.id, c] as const))('%s: A–Z sırasıyla 26 geçerli kelime', (_, c) => {
    expect(c.words.map((w) => w.letter)).toEqual(AZ);
    for (const w of c.words) {
      const main = norm(w.answers[0]);
      const letter = w.letter.toLowerCase();
      // Halka kuralı: kelime harfle başlar ya da o harfi içerir
      expect([w.letter, main, main.includes(letter)]).toEqual([w.letter, main, true]);
      expect(w.meaning.trim().length).toBeGreaterThan(1);
      for (const a of w.answers) expect(norm(a).length).toBeGreaterThan(1);
    }
    // Aynı kategoride aynı kelime iki kez olmasın
    const mains = c.words.map((w) => norm(w.answers[0]));
    expect(new Set(mains).size).toBe(mains.length);
  });
});
