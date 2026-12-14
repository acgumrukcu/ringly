import { LetterRingMini } from '@/components/dashboard/letter-ring-mini';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import type { DashboardData } from '@/features/dashboard/types';
import { RotateCcw } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

type Props = { round: NonNullable<DashboardData['lastRound']>; onContinue: () => void };

export function ContinueCard({ round, onContinue }: Props) {
  const correct = round.letters.filter((l) => l === 'correct').length;
  return (
    <Card className="gap-4">
      <View className="flex-row items-center gap-4">
        <LetterRingMini letters={round.letters} />
        <View className="flex-1 gap-1">
          <Text variant="caption">Son turun</Text>
          <Text variant="title3" numberOfLines={1}>
            {round.categoryName}
          </Text>
          <Text variant="subhead">
            {correct}/26 doğru · {round.score} puan
          </Text>
        </View>
      </View>
      <Button label="Yeniden oyna" icon={RotateCcw} variant="accent" block onPress={onContinue} />
    </Card>
  );
}
