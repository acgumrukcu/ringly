import { Text } from '@/components/ui/text';
import type { LetterState } from '@/features/dashboard/types';
import { PRESS_SPRING } from '@/lib/tokens';
import { cn } from '@/lib/utils';
import * as React from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withSpring } from 'react-native-reanimated';

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Durum → zemin/metin. Tam sınıf adları (Tailwind dinamik birleştirmeyi taramaz).
const TONE: Record<LetterState | 'active', { bg: string; fg: string }> = {
  idle: { bg: 'bg-secondary border-hairline border-border', fg: 'text-secondary-foreground' },
  active: { bg: 'bg-accent', fg: 'text-accent-foreground' },
  correct: { bg: 'bg-success', fg: 'text-success-foreground' },
  wrong: { bg: 'bg-destructive', fg: 'text-destructive-foreground' },
  passed: { bg: 'bg-warning', fg: 'text-warning-foreground' },
};

type Props = {
  states: LetterState[];
  index: number;
  /** Çemberin ortasına çizilir (süre, anlam, geri bildirim). */
  children: React.ReactNode;
  /** Ekran okuyucu etiketi. Verilmezse oyun durumu okunur (doğru/yanlış sayısı, sıradaki harf). */
  accessibilityLabel?: string;
  /** Halkanın en büyük boyutu (pt). */
  maxSize?: number;
};

/**
 * 26 harflik çember. Kullanılabilir alanın kısa kenarına göre ölçeklenir:
 * klavye açılınca küçülür, tablette büyür. A en üstte, saat yönünde.
 */
export function LetterRing({ states, index, children, accessibilityLabel, maxSize = 440 }: Props) {
  const [size, setSize] = React.useState(0);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize(Math.floor(Math.min(width, height, maxSize)));
  };

  const d = Math.max(26, size * 0.105);
  const r = size / 2 - d * 0.62;
  const inner = Math.max(0, (r - d / 2 - 6) * 2);

  const counts = {
    correct: states.filter((s) => s === 'correct').length,
    wrong: states.filter((s) => s === 'wrong').length,
  };

  return (
    <View testID="letter-ring" className="flex-1 items-center justify-center self-stretch" onLayout={onLayout}>
      {size > 0 ? (
        <View style={{ width: size, height: size }}>
          <View
            accessible
            accessibilityLabel={accessibilityLabel ?? `Harf çemberi: ${counts.correct} doğru, ${counts.wrong} yanlış. Sıradaki harf ${AZ[index]}.`}
            style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
            {states.map((s, i) => {
              const a = (i / states.length) * Math.PI * 2 - Math.PI / 2;
              return (
                <Bubble
                  key={i}
                  letter={AZ[i]}
                  state={s}
                  active={i === index && (s === 'idle' || s === 'passed')}
                  size={d}
                  x={size / 2 + r * Math.cos(a)}
                  y={size / 2 + r * Math.sin(a)}
                />
              );
            })}
          </View>
          <View
            className="items-center justify-center"
            style={{ position: 'absolute', left: (size - inner) / 2, top: (size - inner) / 2, width: inner, height: inner }}>
            {children}
          </View>
        </View>
      ) : null}
    </View>
  );
}

function Bubble({ letter, state, active, size, x, y }: { letter: string; state: LetterState; active: boolean; size: number; x: number; y: number }) {
  const reduce = useReducedMotion();
  const t = TONE[active ? 'active' : state];
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(active && !reduce ? 1.2 : 1, PRESS_SPRING) }],
  }));
  // Animasyonlu katman yalnızca style alır (konum + ölçek). Renk/şekil içteki düz View'da.
  return (
    <Animated.View
      importantForAccessibility="no-hide-descendants"
      style={[{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, zIndex: active ? 2 : 1 }, style]}>
      <View className={cn('flex-1 items-center justify-center rounded-full', t.bg, active && 'border-2 border-foreground')}>
        <Text variant="label" maxFontSizeMultiplier={1} className={cn('font-display', t.fg)} style={{ fontSize: size * 0.42, lineHeight: size * 0.5 }}>
          {letter}
        </Text>
      </View>
    </Animated.View>
  );
}
