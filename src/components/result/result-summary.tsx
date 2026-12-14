import { StatTile } from '@/components/dashboard/stat-tile';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { levelFromXp } from '@/features/game/engine';
import type { RoundResult } from '@/features/progress/store';
import { cn } from '@/lib/utils';
import { PartyPopper, Star, Trophy } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

type Props = { result: RoundResult; categoryName: string; totalXp: number };

/** Sonucun üst kısmı: puan, yıldızlar, sayımlar, XP ve seviye ilerlemesi. */
export function ResultSummary({ result, categoryName, totalXp }: Props) {
  const total = result.points + result.bonus;
  const level = levelFromXp(totalXp);
  const leveledUp = level.number > result.levelBefore;

  return (
    <View className="gap-6">
      <View className="items-center gap-2 pt-4">
        <Text variant="subhead">{categoryName}</Text>
        <Text variant="display" accessibilityLabel={`${total} puan`} className="text-[56px] leading-[60px]" style={{ fontVariant: ['tabular-nums'] }}>
          {total}
        </Text>
        <Text variant="caption">tur puanı</Text>
        <View accessible accessibilityLabel={`${result.stars} / 3 yıldız`} className="mt-1 flex-row gap-2">
          {[1, 2, 3].map((i) => (
            <Icon
              key={i}
              as={Star}
              size={32}
              strokeWidth={2}
              className={i <= result.stars ? 'text-warning' : 'text-border'}
              fill={i <= result.stars ? 'currentColor' : 'transparent'}
            />
          ))}
        </View>
        {result.newBest && result.correct > 0 ? (
          <View className="mt-1 flex-row items-center gap-1.5 rounded-full bg-accent/25 px-3 py-1.5">
            <Icon as={Trophy} tokenSize="sm" className="text-foreground" />
            <Text variant="label">Bu kategoride yeni rekor</Text>
          </View>
        ) : null}
      </View>

      <View className="flex-row gap-3">
        <StatTile value={String(result.correct)} label="Doğru" />
        <StatTile value={String(result.wrong)} label="Yanlış" />
        <StatTile value={String(result.empty)} label="Boş" />
      </View>

      <Card variant={leveledUp ? 'hero' : 'surface'} className="gap-3">
        {leveledUp ? (
          <View className="flex-row items-center gap-2">
            <Icon as={PartyPopper} tokenSize="md" className="text-accent" />
            <Text variant="title3" className="text-hero-foreground">
              Seviye atladın: {level.name}
            </Text>
          </View>
        ) : null}
        <View className="flex-row items-center justify-between">
          <Text variant="label" className={cn(leveledUp && 'text-hero-foreground')}>
            Seviye {level.number} · {level.name}
          </Text>
          <Text variant="label" className={leveledUp ? 'text-accent' : 'text-primary'}>
            +{total} XP{result.bonus ? ` (süre +${result.bonus})` : ''}
          </Text>
        </View>
        <Progress
          value={level.xp / level.xpForNext}
          className={cn('h-2.5', leveledUp && 'bg-hero-foreground/15')}
          indicatorClassName="bg-accent"
          accessibilityLabel={`Seviye ilerlemesi, ${level.xp} / ${level.xpForNext} XP`}
        />
      </Card>
    </View>
  );
}
