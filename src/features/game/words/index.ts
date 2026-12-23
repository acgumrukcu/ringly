/**
 * Kategori havuzları: temel 26 kelimenin üstüne eklenen kelimeler (kategori id → satırlar).
 * Satır biçimi data.ts'teki parsePool'da: "cevap1/cevap2|Türkçe anlam", ilk harfle başlamayanlar "X:box|Kutu".
 * Doğrulama: __tests__/categories.test.ts (harf kuralı, tekrar, boş anlam, harf başına en az bir kelime).
 */
import { A1 } from './a1';
import { A2 } from './a2';
import { B1 } from './b1';
import { B2 } from './b2';
import { C1 } from './c1';
import { EXAM } from './exam';
import { EXTRA } from './extra';

export const POOLS: Record<string, string[]> = { ...A1, ...A2, ...B1, ...B2, ...C1, ...EXAM, ...EXTRA };
