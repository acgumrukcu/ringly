import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import type { DashboardData } from '@/features/dashboard/types';
import { Flame, Target } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

type Props = Pick<DashboardData, 'level' | 'streakDays' | 'dailyGoal'>;

/** Ekranın tek "hero" kartı: seviye + XP + seri + günlük hedef. */
export function LevelCard({ level, streakDays, dailyGoal }: Props) {
  const left = level.xpForNext - level.xp;
  return (
    <Card variant="hero" padding="lg" className="gap-5">
      <View className="flex-row items-center gap-4">
        <View
          accessibilityLabel={`Seviye ${level.number}`}
          className="h-16 w-16 items-center justify-center rounded-full bg-accent">
          <Text variant="numeric" className="text-title1 text-accent-foreground">
            {level.number}
          </Text>
        </View>
        <View className="flex-1 gap-0.5">
          <Text variant="caption" className="text-hero-foreground/70">
            Seviye {level.number}
          </Text>
          <Text variant="title2" className="text-hero-foreground">
            {level.name}
          </Text>
        </View>
      </View>

      <View className="gap-2">
        <Progress
          value={level.xp / level.xpForNext}
          className="h-2.5 bg-hero-foreground/15"
          indicatorClassName="bg-accent"
          accessibilityLabel={`Seviye ilerlemesi, ${level.xp} / ${level.xpForNext} XP`}
        />
        <View className="flex-row justify-between">
          <Text variant="label" className="text-hero-foreground">
            {level.xp} / {level.xpForNext} XP
          </Text>
          <Text variant="label" className="text-hero-foreground/70">
            Seviye {level.number + 1}'e {left} XP
          </Text>
        </View>
      </View>

      <View className="flex-row gap-3">
        <Chip icon={Flame} value={`${streakDays} gün`} label="Seri" />
        <Chip icon={Target} value={`${dailyGoal.done}/${dailyGoal.target} tur`} label="Günlük hedef" />
      </View>
    </Card>
  );
}

function Chip({ icon, value, label }: { icon: typeof Flame; value: string; label: string }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      className="flex-1 flex-row items-center gap-2 rounded-md bg-hero-foreground/10 px-3 py-2.5">
      <Icon as={icon} tokenSize="md" className="text-accent" />
      <View className="flex-1">
        <Text variant="label" className="text-hero-foreground" numberOfLines={1}>
          {value}
        </Text>
        <Text variant="caption" className="text-hero-foreground/70" numberOfLines={1}>
          {label}
        </Text>
      </View>
    </View>
  );
}
