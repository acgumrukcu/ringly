import { cn } from '@/lib/utils';
import * as React from 'react';
import { View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Klavye açıkken içeriği klavyenin üstünde tutar; iOS ve Android'de aynı davranır.
 *
 * Neden react-native'in KeyboardAvoidingView'i değil: Expo SDK 54+ Android'de edge-to-edge zorunlu,
 * sistem pencereyi küçültmez ve RN'in bileşeni Android'de klavyeyi hesaba katmaz (içerik altta kalır).
 * react-native-keyboard-controller klavyeyi kare kare izler ve iki platformda aynı sonucu verir.
 * (Reanimated'in useAnimatedKeyboard'u da Reanimated 4'te bu paket lehine kullanımdan kaldırıldı.)
 *
 * Klavye kapalıyken alt güvenli alan (Android gezinme çubuğu / iPhone ana ekran çizgisi) korunur;
 * açıkken `automaticOffset` sayesinde yalnızca klavyenin gerçekten örttüğü kadar boşluk eklenir.
 * Bu bileşeni kullanan ekranın Screen'i alt güvenli alanı EKLEMEMELİ (scroll={false}, footer yok).
 * Kök layout'ta <KeyboardProvider> olmalı.
 */
export function KeyboardAvoider({ children, className }: { children: React.ReactNode; className?: string }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingBottom: bottom }}>
      {/* KeyboardAvoidingView içte Reanimated kullanır → yalnızca style alır (SKILL.md §5). */}
      <KeyboardAvoidingView behavior="padding" automaticOffset style={{ flex: 1 }}>
        <View className={cn('flex-1', className)}>{children}</View>
      </KeyboardAvoidingView>
    </View>
  );
}
