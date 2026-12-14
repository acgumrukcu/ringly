import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Supabase istemcisi. .env doldurulmadıysa `null`: uygulama yalnızca misafir modunda çalışır,
 * hiçbir ekran çökmez. Anahtar "anon/publishable" anahtardır; güvenlik RLS kurallarından gelir
 * (supabase/migrations). Service role anahtarı ASLA uygulamaya konmaz.
 */
export const supabase: SupabaseClient | null =
  url && key
    ? createClient(url, key, {
        auth: {
          storage: AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;

export const isSupabaseConfigured = supabase !== null;

// Uygulama ön plandayken oturum jetonunu yenile, arka planda dur (Supabase'in RN önerisi).
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
