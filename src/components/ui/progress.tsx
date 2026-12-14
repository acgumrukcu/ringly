import { DURATION, EASING } from '@/lib/tokens';
import { cn } from '@/lib/utils';
import * as React from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

type ProgressProps = {
  /** 0–1 arası */
  value: number;
  className?: string;
  /** Dolgu rengi sınıfı, ör. `bg-accent` */
  indicatorClassName?: string;
  accessibilityLabel: string;
};

export function Progress({ value, className, indicatorClassName, accessibilityLabel }: ProgressProps) {
  const reduce = useReducedMotion();
  const clamped = Math.min(1, Math.max(0, value));
  const w = useSharedValue(reduce ? clamped : 0);

  React.useEffect(() => {
    w.value = reduce ? clamped : withTiming(clamped, { duration: DURATION.slow * 2, easing: EASING.standard });
  }, [clamped, reduce, w]);

  const width = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-muted', className)}>
      {/* Animasyonlu katman yalnızca style alır; renk içteki düz View'da (className). */}
      <Animated.View style={[{ height: '100%', borderRadius: 999, overflow: 'hidden' }, width]}>
        <View className={cn('flex-1 bg-primary', indicatorClassName)} />
      </Animated.View>
    </View>
  );
}
