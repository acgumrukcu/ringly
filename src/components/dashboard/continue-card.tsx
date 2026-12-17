import { MiniDial } from '@/components/brand/mini-dial';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import type { DashboardData } from '@/features/dashboard/types';
import * as React from 'react';
import { View } from 'react-native';

type Props = { round: NonNullable<DashboardData['lastRound']>; onContinue: () => void };

export function ContinueCard({ round, onContinue }: Props) {
  const correct = round.letters.filter((l) => l === 'correct').length;
  return (
    <Card padding="lg" className="gap-4">
      <View className="flex-row items-center gap-4">
        <MiniDial letters={round.letters} size={76} />
        <View className="flex-1 gap-0.5">
          <Text variant="caption">Son turun</Text>
          <Text variant="title3" numberOfLines={1}>
            {round.categoryName}
          </Text>
          <Text variant="subhead">
            {correct} doğru, {round.score} puan
          </Text>
        </View>
      </View>
      <Button label="Yeniden oyna" variant="primary" block onPress={onContinue} />
    </Card>
  );
}

/** İlk açılış: henüz tur yok. Boş kadran + tek eylem. */
export function FirstRoundCard({ onStart }: { onStart: () => void }) {
  return (
    <Card padding="lg" className="gap-4">
      <View className="flex-row items-center gap-4">
        <MiniDial size={76} />
        <View className="flex-1 gap-0.5">
          <Text variant="title3">İlk turun</Text>
          <Text variant="subhead">Türkçesini gör, İngilizcesini yaz. 26 harf, tek tur.</Text>
        </View>
      </View>
      <Button label="Günlük Kelimeler ile başla" variant="primary" block onPress={onStart} />
    </Card>
  );
}
