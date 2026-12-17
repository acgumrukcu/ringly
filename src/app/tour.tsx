import { LetterRing } from '@/components/game/letter-ring';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useAuth } from '@/features/auth/store';
import type { LetterState } from '@/features/dashboard/types';
import { LEVELS } from '@/features/game/data';
import { finishOnboarding } from '@/features/onboarding/store';
import { cn } from '@/lib/utils';
import { router } from 'expo-router';
import * as React from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const N = 26;
const idle = (): LetterState[] => Array<LetterState>(N).fill('idle');

type Step = { title: string; body: string; Art: () => React.ReactElement };

const STEPS: Step[] = [
  {
    title: 'Türkçesini gör, İngilizcesini yaz',
    body: 'Kadranın ortasında bir kelimenin Türkçe anlamı ve baş harfi var. İngilizcesini yazıp Gönder’e bas.',
    Art: ArtAnswer,
  },
  {
    title: 'Kadran harf harf döner',
    body: 'Her cevaptan sonra sıradaki harf ibrenin altına gelir. Doğrular yeşil, yanlışlar kırmızı yanar. Bilmediğin harfi pas geç; turun sonunda ona geri dönersin.',
    Art: ArtSpin,
  },
  {
    title: 'Süre bitmeden 26 harf',
    body: 'Her doğru cevap puan getirir, kalan süre de bonus olarak eklenir. Puanların XP’ye dönüşür ve seviyen yükselir.',
    Art: ArtTime,
  },
  {
    title: 'Seviyene göre başla',
    body: 'A1’den C1’e günlük İngilizce, ayrıca YDS, IELTS ve TOEFL setleri. Seviyeni ana ekrandan istediğin zaman değiştirebilirsin.',
    Art: ArtLevels,
  },
];

/**
 * Tanıtım turu: ilk açılışta karşılama ekranından önce bir kez gösterilir; Hesap ekranından tekrar izlenebilir.
 * Görseller gerçek kadran bileşeniyle çizilir, böylece oyunda göreceği şeyin aynısını görür.
 */
export default function TourScreen() {
  const { status } = useAuth();
  const replay = status === 'guest' || status === 'signedIn';
  const [i, setI] = React.useState(0);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  const finish = () => {
    finishOnboarding();
    // İlk açılışta yönlendirme kendiliğinden karşılama ekranına geçer; tekrar izlemede geri dön.
    if (replay && router.canGoBack()) router.back();
  };
  const go = (n: number) => {
    setI(n);
    AccessibilityInfo.announceForAccessibility?.(`Adım ${n + 1} / ${STEPS.length}. ${STEPS[n].title}`);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} className="flex-1 bg-background">
      <View className="w-full max-w-[640px] flex-1 self-center px-5">
        {/* Üst satır: adım çentikleri + Atla */}
        <View className="min-h-12 flex-row items-center justify-between">
          <View
            accessible
            accessibilityLabel={`Adım ${i + 1} / ${STEPS.length}`}
            className="flex-row items-center gap-1.5">
            {STEPS.map((_, k) => (
              <View
                key={k}
                className={cn('h-1.5 rounded-full', k === i ? 'w-6 bg-accent' : k < i ? 'w-3 bg-foreground/60' : 'w-3 bg-foreground/20')}
              />
            ))}
          </View>
          {!last ? <Button label="Atla" variant="ghost" size="sm" onPress={finish} accessibilityHint="Tanıtımı kapatır" /> : null}
        </View>

        {/* Görsel */}
        <View key={`art${i}`} className="flex-1 justify-center py-2">
          <step.Art />
        </View>

        {/* Metin */}
        <Animated.View key={`txt${i}`} entering={FadeIn.duration(220)} style={{ gap: 8, minHeight: 168 }}>
          <Text variant="title1" accessibilityRole="header">
            {step.title}
          </Text>
          <Text variant="body" className="text-muted-foreground">
            {step.body}
          </Text>
        </Animated.View>

        {/* Eylemler */}
        <View className="flex-row gap-3 pb-2 pt-4">
          {i > 0 ? <Button label="Geri" variant="secondary" size="lg" className="flex-1" onPress={() => go(i - 1)} /> : null}
          <Button
            label={last ? 'Başlayalım' : 'Devam'}
            variant="primary"
            size="lg"
            className="flex-[2]"
            onPress={() => (last ? finish() : go(i + 1))}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

/* ---------- Adım görselleri (dekoratif; anlamı metin taşır) ---------- */

function ArtAnswer() {
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden className="flex-1 gap-4 pb-6">
      <LetterRing states={idle()} index={0} maxSize={280} accessibilityLabel="Örnek kadran">
        <View className="items-center px-2">
          <Text variant="label" className="text-muted-foreground">
            A ile başlar
          </Text>
          <Text variant="title2" className="mt-1 text-center">
            Elma
          </Text>
        </View>
      </LetterRing>
      {/* Cevap çubuğunun minyatürü */}
      <View className="flex-row gap-2 self-center" style={{ width: 280 }}>
        <View className="h-12 flex-1 justify-center rounded-md border-2 border-input bg-card px-3">
          <Text variant="bodyStrong">apple</Text>
        </View>
        <View className="h-12 items-center justify-center rounded-md border-2 border-foreground bg-accent px-4 dark:border-accent">
          <Text variant="callout" className="font-sans-semibold text-accent-foreground">
            Gönder
          </Text>
        </View>
      </View>
    </View>
  );
}

/** Kendi kendine oynayan kısa bir tur: doğru, yanlış, pas, doğru… "Hareketi azalt" açıksa durur. */
const SCRIPT: LetterState[] = ['correct', 'wrong', 'passed', 'correct', 'correct', 'wrong'];
const OUTCOME: Record<string, { text: string; cls: string }> = {
  correct: { text: 'Doğru', cls: 'text-success' },
  wrong: { text: 'Yanlış', cls: 'text-destructive' },
  passed: { text: 'Pas', cls: 'text-muted-foreground' },
};

function ArtSpin() {
  const reduce = useReducedMotion();
  const [n, setN] = React.useState(reduce ? 4 : 0);
  React.useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setN((k) => (k >= SCRIPT.length ? 0 : k + 1)), 1300);
    return () => clearInterval(t);
  }, [reduce]);
  const states = idle();
  for (let k = 0; k < n; k++) states[k] = SCRIPT[k];
  const lastOutcome = n > 0 ? OUTCOME[SCRIPT[n - 1]] : null;

  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden className="flex-1 gap-4 pb-6">
      <LetterRing states={states} index={n % N} maxSize={280} accessibilityLabel="Örnek kadran">
        <View className="items-center">
          <Text variant="label" className="text-muted-foreground">
            Sıradaki harf
          </Text>
          <Text variant="display">{String.fromCharCode(65 + (n % N))}</Text>
          <Text variant="label" className={cn('min-h-4', lastOutcome?.cls)}>
            {lastOutcome ? `Önceki: ${lastOutcome.text}` : ' '}
          </Text>
        </View>
      </LetterRing>
      <View className="flex-row justify-center gap-5">
        <Legend letter="A" cls="text-success" label="doğru" />
        <Legend letter="B" cls="text-destructive line-through" label="yanlış" />
        <Legend letter="C" cls="text-muted-foreground" label="pas" />
      </View>
    </View>
  );
}

function Legend({ letter, cls, label }: { letter: string; cls: string; label: string }) {
  return (
    <View className="flex-row items-baseline gap-1.5">
      <Text className={cn('font-display text-[24px] leading-[28px]', cls)}>{letter}</Text>
      <Text variant="subhead">{label}</Text>
    </View>
  );
}

function ArtTime() {
  const states = idle();
  'cccwcccpcccccwccccc'.split('').forEach((c, k) => (states[k] = c === 'c' ? 'correct' : c === 'w' ? 'wrong' : 'passed'));
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden className="flex-1">
      <LetterRing states={states} index={19} maxSize={320} accessibilityLabel="Örnek kadran">
        <View className="items-center">
          <Text variant="label" className="text-muted-foreground">
            Kalan süre
          </Text>
          <Text variant="numeric" className="text-title1 text-primary">
            1:52
          </Text>
          <Text variant="bodyStrong" className="text-success">
            +12 puan
          </Text>
        </View>
      </LetterRing>
    </View>
  );
}

function ArtLevels() {
  const groups = [LEVELS.filter((l) => l.group === 'cefr'), LEVELS.filter((l) => l.group === 'exam')];
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden className="flex-1 justify-center gap-6">
      {groups.map((g, gi) => (
        <View key={gi} className={cn('gap-2', gi > 0 && 'border-t border-border pt-6')}>
          <Text variant="subhead">{gi === 0 ? 'Genel İngilizce' : 'Sınavlar'}</Text>
          <View className="flex-row flex-wrap gap-x-5 gap-y-2">
            {g.map((l, k) => {
              const on = gi === 0 && k === 0;
              return (
                <Pressable key={l.id} disabled className="items-center">
                  <Text className={cn('font-display text-[44px] leading-[50px]', on ? 'text-foreground' : 'text-muted-foreground')}>
                    {l.label}
                  </Text>
                  <View className={cn('h-1 w-full rounded-full', on ? 'bg-accent' : 'bg-transparent')} />
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}
