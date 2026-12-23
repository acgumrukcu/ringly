/// <reference types="jest" />
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Bellekte sahte Supabase: progress satırları + rounds, istenirse "çevrimdışı".
const mockDb = { progress: new Map<string, any>(), rounds: [] as any[], offline: false };
const mockNet = () => {
  if (mockDb.offline) throw new Error('Network request failed');
};
jest.mock('@/lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: {
    from: (table: string) => ({
      select: () => ({
        eq: (_c: string, id: string) => ({
          maybeSingle: async () => {
            mockNet();
            const row = mockDb.progress.get(id);
            return { data: row ? { data: row } : null, error: null };
          },
        }),
      }),
      upsert: async (rows: any) => {
        mockNet();
        if (table === 'progress') mockDb.progress.set(rows.user_id, JSON.parse(JSON.stringify(rows.data)));
        else for (const r of rows) if (!mockDb.rounds.some((x) => x.client_id === r.client_id)) mockDb.rounds.push(r);
        return { error: null };
      },
    }),
  },
}));

import { getCategory } from '../src/features/game/data';
import { buildRound } from '../src/features/learning/srs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { finishRound, getState, readStored, switchOwner } from '@/features/progress/store';
import { startSync, stopSync, syncNow } from '@/features/progress/sync';

const L = (n: number) => Array.from({ length: 26 }, (_, i) => (i < n ? 'correct' : 'wrong')) as any;
const flush = () => new Promise((r) => setTimeout(r, 20));

const H = Array<number>(26).fill(0);
const R = (id: string) => buildRound(getCategory(id)!, {}, '2026-12-10', () => 0);

beforeEach(async () => {
  await AsyncStorage.clear();
  mockDb.progress.clear();
  mockDb.rounds = [];
  mockDb.offline = false;
  stopSync();
});

test('misafir ilerlemesi girişte hesaba BİR KEZ eklenir, misafir kaydı silinir', async () => {
  // Bulutta zaten 2 turluk hesap var
  mockDb.progress.set('u1', { xp: 500, games: 2, correctTotal: 40, answeredTotal: 52, best: { food: 300 }, stars: {}, solved: {},
    streak: { days: 1, lastDate: '2026-12-10' }, today: { date: '2026-12-10', rounds: 1 }, pace: 'normal', lastRound: null, updatedAt: 5 });

  await switchOwner('guest');
  finishRound(R('everyday'), L(20), H, 200, 0); // misafir 1 tur
  const guestXp = getState().xp;

  await switchOwner({ userId: 'u1' });
  await syncNow();

  expect(getState().xp).toBe(500 + guestXp);
  expect(getState().games).toBe(3);
  expect(getState().best).toMatchObject({ food: 300, everyday: 200 });
  expect(mockDb.progress.get('u1').xp).toBe(500 + guestXp);     // buluta gitti
  expect((await readStored('guest')).games).toBe(0);         // misafir silindi

  await syncNow();                                           // tekrar eşitleme çift saymaz
  expect(getState().xp).toBe(500 + guestXp);
});

test('çevrimdışıyken misafir aktarılmaz (toplam yanlış olmasın); bağlantı gelince aktarılır', async () => {
  mockDb.progress.set('u2', { xp: 1000, games: 5, correctTotal: 0, answeredTotal: 0, best: {}, stars: {}, solved: {},
    streak: { days: 0, lastDate: null }, today: { date: '2026-12-10', rounds: 0 }, pace: 'normal', lastRound: null, updatedAt: 5 });
  await switchOwner('guest');
  finishRound(R('food'), L(10), H, 100, 0);
  const g = getState().xp;

  await switchOwner({ userId: 'u2' });
  mockDb.offline = true;
  await syncNow();
  expect((await readStored('guest')).games).toBe(1); // hâlâ duruyor

  mockDb.offline = false;
  await syncNow();
  expect(mockDb.progress.get('u2').xp).toBe(1000 + g);
  expect((await readStored('guest')).games).toBe(0);
});

test('girişliyken oynanan tur rounds tablosuna bir kez yazılır (çevrimdışı kuyruğu dahil)', async () => {
  await switchOwner({ userId: 'u3' });
  startSync();
  await flush();
  mockDb.offline = true;
  finishRound(R('travel'), L(26), H, 300, 40);
  await flush();
  await syncNow();
  expect(mockDb.rounds).toHaveLength(0);
  mockDb.offline = false;
  await syncNow();
  await syncNow();
  expect(mockDb.rounds).toHaveLength(1);
  expect(mockDb.rounds[0]).toMatchObject({ user_id: 'u3', category_id: 'travel', correct: 26, score: 340, stars: 3 });
  stopSync();
});
