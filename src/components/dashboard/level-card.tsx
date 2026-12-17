import { Text } from '@/components/ui/text';
import type { DashboardData } from '@/features/dashboard/types';
import { DURATION, EASING } from '@/lib/tokens';
import * as React from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

type Props = Pick<DashboardData, 'level' | 'streakDays' | 'dailyGoal'>;

const TICKS = 24;

/**
 * Seviye ölçeği: kadran skalası gibi çentikli bir cetvel; pirinç ibre XP'yi gösterir.
 * Altında seri ve günlük hedef düz metin olarak, dikey çizgiyle ayrılır (kutu yok).
 */
export function LevelCard({ level, streakDays, dailyGoal }: Props) {
  const left = level.xpForNext - level.xp;
  const f = Math.min(1, Math.max(0, level.xp / level.xpForNext));
  const [w, setW] = React.useState(0);
  const reduce = useReducedMotion();
  const x = useSharedValue(0);
  React.useEffect(() => {
    const to = f * w;
    x.value = reduce ? to : withTiming(to, { duration: DURATION.slow * 2, easing: EASING.standard });
  }, [f, w, reduce, x]);
  const needle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View className="gap-5">
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={`Seviye ilerlemesi, ${level.xp} / ${level.xpForNext} XP. Seviye ${level.number + 1} için ${left} XP kaldı.`}
        accessibilityValue={{ min: 0, max: level.xpForNext, now: level.xp }}
        className="gap-2">
        <View className="h-9 justify-end" onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
          <View className="flex-row items-end justify-between">
            {Array.from({ length: TICKS + 1 }, (_, i) => {
              const major = i % 6 === 0;
              const done = i / TICKS <= f;
              return (
                <View
                  key={i}
                  className={done ? 'bg-primary' : 'bg-foreground/25'}
                  style={{ width: major ? 2 : 1.5, height: major ? 18 : 10, borderRadius: 1 }}
                />
              );
            })}
          </View>
          <View className="h-0.5 bg-foreground/25" />
          {w > 0 ? (
            <Animated.View style={[{ position: 'absolute', left: -7, top: 0, width: 14, alignItems: 'center' }, needle]}>
              <View
                className="border-t-accent"
                style={{ width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 10, borderLeftColor: 'transparent', borderRightColor: 'transparent' }}
              />
              <View className="bg-accent" style={{ width: 2, height: 26 }} />
            </Animated.View>
          ) : null}
        </View>
        <View className="flex-row justify-between">
          <Text variant="label" style={{ fontVariant: ['tabular-nums'] }}>
            {level.xp} / {level.xpForNext} XP
          </Text>
          <Text variant="label" className="text-muted-foreground">
            Seviye {level.number + 1} için {left} XP
          </Text>
        </View>
      </View>

      <View className="flex-row">
        <Figure value={String(streakDays)} unit="gün" label="Seri" />
        <View className="mx-5 w-px bg-border" />
        <Figure value={`${dailyGoal.done}/${dailyGoal.target}`} unit="tur" label="Bugünkü hedef" />
      </View>
    </View>
  );
}

function Figure({ value, unit, label }: { value: string; unit: string; label: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value} ${unit}`} className="flex-1">
      <View className="flex-row items-baseline gap-1.5">
        <Text variant="numeric" className="text-title1">
          {value}
        </Text>
        <Text variant="callout" className="text-muted-foreground">
          {unit}
        </Text>
      </View>
      <Text variant="caption">{label}</Text>
    </View>
  );
}
