import { Text } from '@/components/ui/text';
import { maskAnswer, ruleText } from '@/features/game/engine';
import type { Word } from '@/features/game/data';
import { THEME } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { useColorScheme } from 'nativewind';
import * as React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

type Props = {
  word: Word;
  hintLevel: number;
  secondsLeft: number;
  totalSeconds: number;
  feedback: { kind: 'correct' | 'wrong'; text: string } | null;
};

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Çemberin içi: süre halkası + süre, kural, Türkçe anlam, ipucu maskesi, geri bildirim. */
export function RoundCenter({ word, hintLevel, secondsLeft, totalSeconds, feedback }: Props) {
  const scheme = useColorScheme().colorScheme ?? 'light';
  const c = THEME[scheme];
  const f = secondsLeft / totalSeconds;
  const arc = f < 0.2 ? c.destructive : f < 0.45 ? c.warning : c.primary;
  const R = 48;
  const C = 2 * Math.PI * R;

  return (
    <View className="h-full w-full items-center justify-center rounded-full bg-card px-[12%]">
      <Svg
        viewBox="0 0 100 100"
        style={{ position: 'absolute', width: '100%', height: '100%' }}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        <Circle cx={50} cy={50} r={R} stroke={c.border} strokeWidth={2.5} fill="none" />
        <Circle
          cx={50}
          cy={50}
          r={R}
          stroke={arc}
          strokeWidth={2.5}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - f)}
          transform="rotate(-90 50 50)"
        />
      </Svg>

      <Text
        variant="numeric"
        accessibilityLabel={`Kalan süre ${secondsLeft} saniye`}
        className={cn('text-title1', f < 0.2 && 'text-destructive')}>
        {fmt(secondsLeft)}
      </Text>
      <Text variant="label" className="mt-1 text-primary">
        {ruleText(word)}
      </Text>
      <Text
        variant="bodyStrong"
        accessibilityLiveRegion="polite"
        className="mt-1 text-center"
        numberOfLines={4}
        adjustsFontSizeToFit
        minimumFontScale={0.8}>
        {word.meaning}
      </Text>
      <View className="mt-1 min-h-5 justify-center">
        {hintLevel > 0 && !feedback ? (
          <Text variant="label" accessibilityLabel="İpucu" className="tracking-[2px] text-muted-foreground">
            {maskAnswer(word.answers[0], hintLevel)}
          </Text>
        ) : null}
        {feedback ? (
          <Text
            variant="label"
            accessibilityRole="alert"
            className={feedback.kind === 'correct' ? 'text-success' : 'text-destructive'}>
            {feedback.text}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
