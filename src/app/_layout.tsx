import '../../global.css';

import { AnimatedSplash } from '@/components/brand/animated-splash';
import { initAuth, useAuth } from '@/features/auth/store';
import { useHydrated } from '@/features/progress/store';
import { NAV_THEME } from '@/lib/theme';
import { Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { ThemeProvider } from 'expo-router/react-navigation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import * as React from 'react';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { Platform, View, useColorScheme as useSystemScheme } from 'react-native';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();
// Kayıtlı oturumu oku → ilerlemeyi doğru sahipten yükle. Bitene kadar splash açık kalır.
initAuth();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  const system = useSystemScheme();
  const { colorScheme, setColorScheme } = useColorScheme();
  const scheme = colorScheme ?? 'light';
  const { status } = useAuth();
  const progressReady = useHydrated();
  const ready = (loaded || !!error) && status !== 'loading' && progressReady;
  const entered = status === 'guest' || status === 'signedIn';

  // Web: NativeWind `darkMode: 'class'` için kök öğeye `dark` sınıfını senkronla (native'de gerekmez).
  React.useEffect(() => {
    if (Platform.OS !== 'web') return;
    const next = system === 'dark' ? 'dark' : 'light';
    setColorScheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  }, [system, setColorScheme]);

  // Yalnızca ilk açılışta bekle. Sonradan (giriş/çıkışta ilerleme yeniden yüklenirken) gezinmeyi
  // söküp takmamak için bir kez açıldıktan sonra hep çizilir.
  const [booted, setBooted] = React.useState(false);
  React.useEffect(() => {
    if (ready && !booted) setBooted(true);
  }, [ready, booted]);

  // Yerel (statik) splash → aynı karede başlayan animasyonlu splash → uygulama.
  const [splashDone, setSplashDone] = React.useState(false);
  const hideNative = React.useCallback(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);
  const finishSplash = React.useCallback(() => setSplashDone(true), []);

  return (
    <View style={{ flex: 1 }}>
      {booted ? <App scheme={scheme} entered={entered} /> : null}
      {splashDone ? null : <AnimatedSplash ready={booted} onFirstFrame={hideNative} onDone={finishSplash} />}
    </View>
  );
}

function App({ scheme, entered }: { scheme: 'light' | 'dark'; entered: boolean }) {
  return (
    <KeyboardProvider>
      <ThemeProvider value={NAV_THEME[scheme]}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: NAV_THEME[scheme].colors.background,
            },
          }}>
          {/* Misafir ya da giriş yapmış oyuncu: uygulama. Seçim yapılmadıysa yalnızca karşılama ekranı. */}
          <Stack.Protected guard={entered}>
            <Stack.Screen name="index" />
            {/* Tur sırasında kaydırarak geri dönme kapalı: çıkış onay diyaloğundan geçer. */}
            <Stack.Screen name="play/[id]" options={{ gestureEnabled: false, animation: 'fade' }} />
            <Stack.Screen name="result" options={{ gestureEnabled: false, animation: 'fade' }} />
            <Stack.Screen name="account" options={{ animation: 'slide_from_right' }} />
          </Stack.Protected>
          <Stack.Protected guard={!entered}>
            <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </KeyboardProvider>
  );
}
