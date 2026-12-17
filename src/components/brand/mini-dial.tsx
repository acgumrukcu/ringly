import type { LetterState } from '@/features/dashboard/types';
import { THEME } from '@/lib/theme';
import { useColorScheme } from 'nativewind';
import * as React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

/**
 * Küçük kadran: oyun ekranındaki kadranın minyatürü. Kobalt halka üstünde 26 çentik;
 * harf durumuna göre renklenir, tepede pirinç ibre. Dekoratif: anlamı yanındaki metin taşır.
 */
export function MiniDial({ letters, size = 72 }: { letters?: LetterState[]; size?: number }) {
  const scheme = useColorScheme().colorScheme ?? 'light';
  const c = THEME[scheme];
  const tone: Record<LetterState, string> = {
    idle: 'rgba(230,236,255,0.35)',
    correct: c.dialCorrect,
    wrong: c.dialWrong,
    passed: c.accent,
  };
  const s = size;
  const R = s / 2 - 3;
  const band = s * 0.17;
  const rm = R - band / 2;
  const list = letters ?? Array.from({ length: 26 }, () => 'idle' as LetterState);
  return (
    <Svg width={s} height={s} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Circle cx={s / 2} cy={s / 2} r={R} fill={c.dial} stroke={c.dialRim} strokeWidth={2} />
      <Circle cx={s / 2} cy={s / 2} r={R - band} fill={c.face} />
      {list.map((st, i) => {
        const a = (i / list.length) * Math.PI * 2 - Math.PI / 2;
        return <Circle key={i} cx={s / 2 + rm * Math.cos(a)} cy={s / 2 + rm * Math.sin(a)} r={s * 0.032} fill={tone[st]} />;
      })}
      <Path d={`M${s / 2 - s * 0.06} 0 L${s / 2 + s * 0.06} 0 L${s / 2} ${s * 0.11} Z`} fill={c.accent} />
    </Svg>
  );
}
