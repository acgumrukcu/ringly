import type { LetterState } from '@/features/dashboard/types';
import { THEME } from '@/lib/theme';
import { useColorScheme } from 'nativewind';
import * as React from 'react';
import Svg, { Circle } from 'react-native-svg';

/**
 * Son turun 26 harflik özet çemberi. SVG className alamadığı için renkler THEME'den gelir.
 * Dekoratif: anlamı yanındaki metin taşır, bu yüzden erişilebilirlikten gizli.
 */
export function LetterRingMini({ letters, size = 72 }: { letters: LetterState[]; size?: number }) {
  const scheme = useColorScheme().colorScheme ?? 'light';
  const c = THEME[scheme];
  const fill: Record<LetterState, string> = {
    idle: c.border,
    correct: c.success,
    wrong: c.destructive,
    passed: c.warning,
  };
  const r = size / 2 - 5;
  return (
    <Svg width={size} height={size} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {letters.map((s, i) => {
        const a = (i / letters.length) * Math.PI * 2 - Math.PI / 2;
        return <Circle key={i} cx={size / 2 + r * Math.cos(a)} cy={size / 2 + r * Math.sin(a)} r={3.2} fill={fill[s]} />;
      })}
    </Svg>
  );
}
