import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Platform } from 'react-native';

type GoogleModule = typeof import('@react-native-google-signin/google-signin');

/**
 * Google Sign-In sarmalayıcı.
 * Native modül Expo Go'da ve web'de YOKTUR; paketi doğrudan import etmek uygulamayı açılışta çökertir.
 * Bu yüzden ilk kullanımda `require` ile, hata yakalanarak yüklenir.
 */
let mod: GoogleModule | null | undefined;

function load(): GoogleModule | null {
  if (mod !== undefined) return mod;
  try {
    mod = Platform.OS === 'web' ? null : (require('@react-native-google-signin/google-signin') as GoogleModule);
    mod?.GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
      iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
      scopes: ['email', 'profile'],
    });
  } catch {
    mod = null;
  }
  return mod;
}

export type GoogleAvailability = 'ready' | 'not-configured' | 'needs-dev-build';

export function googleAvailability(): GoogleAvailability {
  if (!isSupabaseConfigured || !process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID) return 'not-configured';
  return load() ? 'ready' : 'needs-dev-build';
}

export const AVAILABILITY_TEXT: Record<Exclude<GoogleAvailability, 'ready'>, string> = {
  'not-configured': 'Gmail girişi henüz yapılandırılmadı. Şimdilik misafir olarak oynayabilirsin.',
  'needs-dev-build': 'Gmail girişi Expo Go’da çalışmaz; development build gerekiyor. Şimdilik misafir olarak oynayabilirsin.',
};

export type GoogleResult = { ok: true } | { ok: false; cancelled: true } | { ok: false; cancelled?: false; message: string };

/** Google hesabını seçtirir, kimlik jetonunu Supabase'e verir. Başarılıysa oturum açılmış olur. */
export async function signInWithGoogle(): Promise<GoogleResult> {
  const m = load();
  if (!m || !supabase) return { ok: false, message: AVAILABILITY_TEXT[googleAvailability() as 'not-configured'] };
  const { GoogleSignin, isErrorWithCode, statusCodes } = m;
  try {
    if (Platform.OS === 'android') await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const res = await GoogleSignin.signIn();
    if (res.type === 'cancelled') return { ok: false, cancelled: true };
    const token = res.data.idToken;
    if (!token) return { ok: false, message: 'Google kimlik jetonu alınamadı. Web istemci kimliğini kontrol et.' };
    const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token });
    if (error) return { ok: false, message: `Hesaba bağlanılamadı: ${error.message}` };
    return { ok: true };
  } catch (e) {
    if (isErrorWithCode(e)) {
      if (e.code === statusCodes.SIGN_IN_CANCELLED) return { ok: false, cancelled: true };
      if (e.code === statusCodes.IN_PROGRESS) return { ok: false, cancelled: true };
      if (e.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE)
        return { ok: false, message: 'Bu cihazda Google Play Hizmetleri yok ya da güncel değil.' };
    }
    const msg = String((e as Error)?.message ?? e);
    if (/DEVELOPER_ERROR|10:/.test(msg))
      return { ok: false, message: 'Google yapılandırma hatası (DEVELOPER_ERROR): Android SHA-1 parmak izi ve paket adını kontrol et.' };
    if (/network/i.test(msg)) return { ok: false, message: 'İnternet bağlantısı yok. Bağlanınca tekrar dene.' };
    return { ok: false, message: 'Giriş yapılamadı. Biraz sonra tekrar dene.' };
  }
}

export async function signOutGoogle() {
  try {
    await load()?.GoogleSignin.signOut();
  } catch {}
}
