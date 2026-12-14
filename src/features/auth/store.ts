import { clearOwner, switchOwner } from '@/features/progress/store';
import { startSync, stopSync, syncNow } from '@/features/progress/sync';
import { supabase } from '@/lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import * as React from 'react';
import { signInWithGoogle, signOutGoogle, type GoogleResult } from './google';

/**
 * Oturum durumu.
 *  loading   açılışta: kayıtlı oturum okunuyor (splash ekranı bu sırada açık kalır)
 *  signedOut hiç seçim yapılmamış → karşılama ekranı
 *  guest     misafir: ilerleme yalnızca bu cihazda
 *  signedIn  Google hesabı: ilerleme Supabase ile eşitlenir
 */
export type AuthStatus = 'loading' | 'signedOut' | 'guest' | 'signedIn';
export type AuthUser = { id: string; email: string | null; name: string | null; avatarUrl: string | null };
type AuthState = { status: AuthStatus; user: AuthUser | null };

const GUEST_FLAG = 'ringly.auth.guest';

let auth: AuthState = { status: 'loading', user: null };
const listeners = new Set<() => void>();
const setAuth = (next: AuthState) => {
  auth = next;
  listeners.forEach((l) => l());
};

export const useAuth = () =>
  React.useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => auth,
    () => auth
  );

const toUser = (s: Session): AuthUser => {
  const m = s.user.user_metadata ?? {};
  return {
    id: s.user.id,
    email: s.user.email ?? null,
    name: (m.full_name as string) ?? (m.name as string) ?? null,
    avatarUrl: (m.avatar_url as string) ?? (m.picture as string) ?? null,
  };
};

/** Oturum değişince ilerleme deposunu doğru sahibe geçirir ve eşitlemeyi başlatır/durdurur. */
async function apply(session: Session | null) {
  if (session) {
    const user = toUser(session);
    if (auth.status === 'signedIn' && auth.user?.id === user.id) {
      setAuth({ status: 'signedIn', user }); // yalnızca jeton yenilendi
      return;
    }
    await switchOwner({ userId: user.id });
    setAuth({ status: 'signedIn', user });
    startSync(); // ilk eşitleme misafir ilerlemesini de hesaba aktarır
    return;
  }
  stopSync();
  await switchOwner('guest');
  const guest = (await AsyncStorage.getItem(GUEST_FLAG)) === '1';
  setAuth({ status: guest ? 'guest' : 'signedOut', user: null });
}

let started = false;

/** Kök layout'ta bir kez çağrılır. */
export async function initAuth() {
  if (started) return;
  started = true;
  if (!supabase) return apply(null);
  const { data } = await supabase.auth.getSession();
  await apply(data.session);
  supabase.auth.onAuthStateChange((_event, session) => {
    // Supabase dinleyicisi içinde başka supabase çağrısı beklenmemeli → bir sonraki tura bırak.
    setTimeout(() => void apply(session), 0);
  });
}

export async function continueAsGuest() {
  await AsyncStorage.setItem(GUEST_FLAG, '1');
  setAuth({ status: 'guest', user: null });
}

export async function signIn(): Promise<GoogleResult> {
  const r = await signInWithGoogle();
  // Başarılıysa onAuthStateChange → apply() devralır.
  if (r.ok) await AsyncStorage.setItem(GUEST_FLAG, '1');
  return r;
}

/** Çıkış: hesabın verisi bulutta kalır; cihaz misafir moduna döner (boş misafir ilerlemesiyle). */
export async function signOut() {
  await syncNow(); // son değişiklikler gitsin
  await signOutGoogle();
  await supabase?.auth.signOut();
}

/** Hesabı ve buluttaki tüm ilerlemeyi kalıcı olarak siler. */
export async function deleteAccount(): Promise<{ ok: boolean; message?: string }> {
  if (!supabase || auth.status !== 'signedIn' || !auth.user) return { ok: false, message: 'Giriş yapılmamış.' };
  const id = auth.user.id;
  const { error } = await supabase.rpc('delete_my_account');
  if (error) return { ok: false, message: 'Hesap silinemedi. İnternet bağlantını kontrol edip tekrar dene.' };
  await clearOwner({ userId: id });
  await AsyncStorage.removeItem(`ringly.pendingRounds:${id}`);
  await signOutGoogle();
  await supabase.auth.signOut({ scope: 'local' });
  return { ok: true };
}
