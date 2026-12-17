import { GoogleButton } from '@/components/auth/google-button';
import { LetterRing } from '@/components/game/letter-ring';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { continueAsGuest } from '@/features/auth/store';
import { LINKS, openLink } from '@/lib/links';
import type { LetterState } from '@/features/dashboard/types';
import * as React from 'react';
import { View } from 'react-native';

// Marka görseli: yarısı çözülmüş bir tur (dekoratif).
const DEMO: LetterState[] = 'ccccccccwccpcc'.split('').map((c) => (c === 'c' ? 'correct' : c === 'w' ? 'wrong' : 'passed'));
const STATES: LetterState[] = [...DEMO, ...Array<LetterState>(26 - DEMO.length).fill('idle')];

/** Splash'tan sonraki ilk ekran: misafir ya da Google ile devam. */
export default function WelcomeScreen() {
  const [busy, setBusy] = React.useState(false);

  return (
    <Screen
      scroll={false}
      footer={
        <View className="gap-2">
          <GoogleButton label="Google ile devam et" onBusyChange={setBusy} />
          <Button label="Misafir olarak devam et" variant="ghost" size="lg" block disabled={busy} onPress={continueAsGuest} />
          <Text variant="caption" className="px-4 pb-2 text-center">
            Misafir ilerlemen bu telefonda saklanır. İstediğin zaman Google ile giriş yapıp hesabına aktarabilirsin.{' '}
            <Text
              variant="caption"
              accessibilityRole="link"
              className="text-primary underline"
              onPress={() => openLink(LINKS.privacy)}
              suppressHighlighting>
              Gizlilik politikası
            </Text>
          </Text>
        </View>
      }>
      <View className="flex-1 justify-center gap-6 py-4">
        <View className="flex-1 items-center justify-center">
          <LetterRing states={STATES} index={DEMO.length} maxSize={340} accessibilityLabel="Ringly harf çemberi">
            <View className="items-center">
              <Text variant="display" className="text-[44px] leading-[48px]" accessibilityRole="header">
                Ringly
              </Text>
              <Text variant="label" className="text-primary">
                A’dan Z’ye İngilizce
              </Text>
            </View>
          </LetterRing>
        </View>
        <View className="items-center gap-2 px-2">
          <Text variant="title1" className="text-center" accessibilityRole="header">
            {'Her gün bir tur,\n26 kelime'}
          </Text>
          <Text variant="subhead" className="max-w-[320px] text-center">
            Türkçe anlamı oku, İngilizcesini yaz. Seri yap, seviye atla, ilerlemeni hiç kaybetme.
          </Text>
        </View>
      </View>
    </Screen>
  );
}
