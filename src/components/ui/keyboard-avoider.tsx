import { cn } from '@/lib/utils';
import * as React from 'react';
import { View } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Klavye açıkken içeriği klavyenin üstünde tutar; iOS ve Android'de aynı davranır.
 *
 * Alt boşluk = max(alt güvenli alan, klavye yüksekliği). İkisi de ekranın fiziksel alt kenarından ölçülür:
 * - klavye kapalı: gezinme çubuğu / ana ekran çizgisi kadar boşluk,
 * - klavye açık: klavyenin tamamı kadar (gezinme çubuğu klavyenin içinde kalır, iki kez sayılmaz).
 * Klavye yüksekliği react-native-keyboard-controller'dan kare kare gelir → açılış animasyonuyla birlikte kayar.
 *
 * Neden KeyboardAvoidingView (RN ya da keyboard-controller) değil: Android edge-to-edge'de ikisi de
 * pencere boyutu/gezinme çubuğu hesabında şaşıyor; 3 tuşlu gezinmeli telefonlarda cevap çubuğu
 * gezinme çubuğu yüksekliği kadar klavyenin altında kalıyordu.
 *
 * Gereksinimler: bu bileşen ekranın alt kenarına kadar uzanmalı (Screen scroll={false}, footer yok,
 * alt güvenli alan EKLENMEMİŞ) ve kök layout'ta <KeyboardProvider navigationBarTranslucent statusBarTranslucent> olmalı.
 */
export function KeyboardAvoider({ children, className }: { children: React.ReactNode; className?: string }) {
  const { bottom } = useSafeAreaInsets();
  const { height } = useReanimatedKeyboardAnimation(); // açıkken negatif
  // Animated.View yalnızca style alır (SKILL.md §5); sınıflar içteki düz View'da.
  const pad = useAnimatedStyle(() => ({ paddingBottom: Math.max(bottom, -height.value) }), [bottom]);
  return (
    <Animated.View style={[{ flex: 1 }, pad]}>
      <View className={cn('flex-1', className)}>{children}</View>
    </Animated.View>
  );
}
