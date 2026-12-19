import '../../global.css';

import { AnimatedSplash } from '@/components/brand/animated-splash';
import { initAuth, useAuth } from '@/features/auth/store';
import { useOnboarding } from '@/features/onboarding/store';
import { useHydrated } from '@/features/progress/store';
import { NAV_THEME } from '@/lib/theme';
import { BigShouldersDisplay_800ExtraBold, BigShouldersDisplay_900Black } from '@expo-google-fonts/big-shoulders-display';
import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  InstrumentSans_700Bold,
} from '@expo-google-fonts/instrument-sans';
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
    BigShouldersDisplay_800ExtraBold,
    BigShouldersDisplay_900Black,
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    InstrumentSans_700Bold,
  });
  const system = useSystemScheme();
  const { colorScheme, setColorScheme } = useColorScheme();
  const scheme = colorScheme ?? 'light';
  const { status } = useAuth();
  const progressReady = useHydrated();
  const onboarding = useOnboarding();
  const ready = (loaded || !!error) && status !== 'loading' && progressReady && onboarding.hydrated;
  const entered = status === 'guest' || status === 'signedIn';
  // Tanıtım turu yalnızca yeni kurulumda: zaten oynayan (misafir/girişli) oyuncuya güncellemede gösterilmez.
  const needTour = !onboarding.done && !entered;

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
      {booted ? <App scheme={scheme} entered={entered} needTour={needTour} /> : null}
      {splashDone ? null : <AnimatedSplash ready={booted} onFirstFrame={hideNative} onDone={finishSplash} />}
    </View>
  );
}

function App({ scheme, entered, needTour }: { scheme: 'light' | 'dark'; entered: boolean; needTour: boolean }) {
  return (
    // Expo SDK 54+ Android'de edge-to-edge zorunlu: klavye yüksekliği gezinme çubuğu dahil ölçülsün.
    <KeyboardProvider navigationBarTranslucent statusBarTranslucent>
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
          {/* Tanıtım turu: yeni kurulumda karşılamadan önce; oyuncu sonra Hesap ekranından tekrar açabilir. */}
          <Stack.Protected guard={needTour || entered}>
            <Stack.Screen name="tour" options={{ animation: needTour ? 'fade' : 'slide_from_bottom' }} />
          </Stack.Protected>
          <Stack.Protected guard={!entered && !needTour}>
            <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </KeyboardProvider>
  );
}
