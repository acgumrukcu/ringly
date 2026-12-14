import { supabase } from '@/lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as React from 'react';
import { AppState } from 'react-native';
import { importGuest, mergeSync, sameProgress } from './merge';
import {
  clearGuest,
  getOwner,
  getState,
  onLocalChange,
  onRoundFinished,
  readStored,
  replaceFromSync,
} from './store';
import { normalize, type Progress, type RoundResult } from './types';

/**
 * Bulut eşitlemesi (yalnızca giriş yapılmışken).
 *
 * Her eşitleme: buluttan çek → yereli ile birleştir (mergeSync) → misafir verisi varsa bir kez aktar
 * (importGuest) → farklıysa geri yaz → bekleyen turları gönder.
 * Tetikleyiciler: giriş, uygulama ön plana gelince, her yerel değişiklikten 1.5 sn sonra, tur bitince.
 * Çevrimdışıyken hiçbir şey kaybolmaz: yerel kayıt ve bekleyen tur kuyruğu cihazda durur.
 */

export type SyncStatus = 'off' | 'syncing' | 'synced' | 'offline' | 'error';
type SyncState = { status: SyncStatus; lastSyncedAt: number | null };

let sync: SyncState = { status: 'off', lastSyncedAt: null };
const listeners = new Set<() => void>();
const setSync = (next: Partial<SyncState>) => {
  sync = { ...sync, ...next };
  listeners.forEach((l) => l());
};
export const useSyncState = () =>
  React.useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => sync,
    () => sync
  );

const pendingKey = (userId: string) => `ringly.pendingRounds:${userId}`;

const isOffline = (e: unknown) => /network|fetch|timed? ?out/i.test(String((e as Error)?.message ?? e));

async function pull(userId: string): Promise<Progress | null> {
  const { data, error } = await supabase!.from('progress').select('data').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data ? normalize(data.data as Partial<Progress>) : null;
}

async function push(userId: string, p: Progress) {
  const { error } = await supabase!
    .from('progress')
    .upsert({ user_id: userId, data: p, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  if (error) throw error;
}

async function queueRound(userId: string, r: RoundResult) {
  const raw = await AsyncStorage.getItem(pendingKey(userId));
  const list: RoundResult[] = raw ? JSON.parse(raw) : [];
  list.push(r);
  await AsyncStorage.setItem(pendingKey(userId), JSON.stringify(list.slice(-200)));
}

async function flushRounds(userId: string) {
  const raw = await AsyncStorage.getItem(pendingKey(userId));
  const list: RoundResult[] = raw ? JSON.parse(raw) : [];
  if (!list.length) return;
  const rows = list.map((r) => ({
    user_id: userId,
    client_id: r.clientId,
    category_id: r.categoryId,
    correct: r.correct,
    wrong: r.wrong,
    score: r.points + r.bonus,
    stars: r.stars,
    pace: r.pace,
    played_at: new Date(r.playedAt).toISOString(),
  }));
  const { error } = await supabase!.from('rounds').upsert(rows, { onConflict: 'user_id,client_id', ignoreDuplicates: true });
  if (error) throw error;
  await AsyncStorage.removeItem(pendingKey(userId));
}

let running: Promise<void> | null = null;

/** Şimdi eşitle. Aynı anda tek eşitleme çalışır; çağıranlar aynı sözü bekler. */
export function syncNow(): Promise<void> {
  if (running) return running;
  const o = getOwner();
  if (!supabase || o === 'guest') return Promise.resolve();
  const userId = o.userId;
  running = (async () => {
    setSync({ status: 'syncing' });
    try {
      const remote = await pull(userId);
      const local = getState();
      let merged = remote ? mergeSync(local, remote) : local;

      // Misafir ilerlemesi: yalnızca bulut başarıyla okunduktan sonra aktar (yoksa toplam yanlış olur).
      const guest = await readStored('guest');
      const importing = guest.games > 0;
      if (importing) merged = importGuest(merged, guest);

      if (!sameProgress(local, merged)) replaceFromSync(merged); // önce hesabın yerel kopyasına yaz…
      if (importing) await clearGuest(); //                          …sonra misafiri sil (çift aktarım olmaz)
      if (!remote || !sameProgress(remote, merged)) await push(userId, merged);
      await flushRounds(userId);
      setSync({ status: 'synced', lastSyncedAt: Date.now() });
    } catch (e) {
      setSync({ status: isOffline(e) ? 'offline' : 'error' });
    } finally {
      running = null;
    }
  })();
  return running;
}

let stop: (() => void) | null = null;

/** Giriş yapılınca bir kez çağrılır (store zaten bu kullanıcıya geçmiş olmalı). */
export function startSync() {
  stopSync();
  if (!supabase) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const offChange = onLocalChange(() => {
    clearTimeout(timer);
    timer = setTimeout(() => void syncNow(), 1500);
  });
  const offRound = onRoundFinished((r) => {
    const o = getOwner();
    if (o !== 'guest') void queueRound(o.userId, r);
  });
  const app = AppState.addEventListener('change', (s) => {
    if (s === 'active') void syncNow();
  });
  stop = () => {
    clearTimeout(timer);
    offChange();
    offRound();
    app.remove();
  };
  setSync({ status: 'syncing' });
  void syncNow();
}

export function stopSync() {
  stop?.();
  stop = null;
  setSync({ status: 'off', lastSyncedAt: null });
}
