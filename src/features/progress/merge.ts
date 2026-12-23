import { mergeMemory } from '@/features/learning/srs';
import type { Progress, Stars } from './types';

/**
 * İki ilerleme kaydını birleştiren SAF fonksiyonlar (React, ağ, zaman yok → test edilir).
 *
 * mergeSync(a, b)   Aynı hesabın iki kopyası (telefon ↔ bulut). Değişmeli ve tekrar uygulanabilir:
 *                   mergeSync(a, b) = mergeSync(b, a), mergeSync(x, x) = x. Sayaçlar MAKSİMUM alınır,
 *                   çünkü iki kopya aynı geçmişi paylaşır; toplamak çift sayar.
 *
 * importGuest(acc, g)  Misafirin hesapsız kazandığı ilerlemenin hesaba BİR KEZ aktarılması.
 *                   Bu geçmişler ayrıdır → sayaçlar TOPLANIR, rekorlar/yıldızlar maksimum alınır.
 *
 * Bilinen sınır: aynı hesap iki cihazda aynı anda çevrimdışı oynanırsa, eşitlemede küçük olan
 * XP artışı kaybolur (maksimum alınır). Tam çözüm XP'yi `rounds` tablosundan hesaplamaktır.
 */

const maxRecord = <T extends number>(a: Record<string, T>, b: Record<string, T>) => {
  const out: Record<string, T> = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v) as T;
  return out;
};

const laterStreak = (a: Progress['streak'], b: Progress['streak']): Progress['streak'] => {
  if (a.lastDate === b.lastDate) return { lastDate: a.lastDate, days: Math.max(a.days, b.days) };
  if (!a.lastDate) return b;
  if (!b.lastDate) return a;
  return a.lastDate > b.lastDate ? a : b; // YYYY-MM-DD metin karşılaştırması tarih sırasıdır
};

const laterRound = (a: Progress['lastRound'], b: Progress['lastRound']) => {
  if (!a) return b;
  if (!b) return a;
  return b.playedAt > a.playedAt ? b : a;
};

export function mergeSync(a: Progress, b: Progress): Progress {
  const newer = b.updatedAt > a.updatedAt ? b : a;
  return {
    xp: Math.max(a.xp, b.xp),
    games: Math.max(a.games, b.games),
    correctTotal: Math.max(a.correctTotal, b.correctTotal),
    answeredTotal: Math.max(a.answeredTotal, b.answeredTotal),
    pace: newer.pace,
    best: maxRecord(a.best, b.best),
    stars: maxRecord<Stars>(a.stars, b.stars),
    solved: maxRecord(a.solved, b.solved),
    lastRound: laterRound(a.lastRound, b.lastRound),
    streak: laterStreak(a.streak, b.streak),
    today:
      a.today.date === b.today.date
        ? { date: a.today.date, rounds: Math.max(a.today.rounds, b.today.rounds) }
        : a.today.date > b.today.date
          ? a.today
          : b.today,
    words: mergeMemory(a.words, b.words),
    updatedAt: Math.max(a.updatedAt, b.updatedAt),
  };
}

export function importGuest(account: Progress, guest: Progress): Progress {
  if (guest.games === 0) return account;
  const merged = mergeSync(account, guest);
  return {
    ...merged,
    xp: account.xp + guest.xp,
    games: account.games + guest.games,
    correctTotal: account.correctTotal + guest.correctTotal,
    answeredTotal: account.answeredTotal + guest.answeredTotal,
    today:
      account.today.date === guest.today.date
        ? { date: account.today.date, rounds: account.today.rounds + guest.today.rounds }
        : merged.today,
    updatedAt: Math.max(account.updatedAt, guest.updatedAt, 1),
  };
}

/** İçerik olarak aynı mı (gereksiz yazma/ağ isteğini önlemek için). */
export const sameProgress = (a: Progress, b: Progress) => JSON.stringify(a) === JSON.stringify(b);
