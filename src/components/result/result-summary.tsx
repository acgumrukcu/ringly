import { StatRow, StatTile } from '@/components/dashboard/stat-tile';
import { Icon } from '@/components/ui/icon';
import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { levelFromXp } from '@/features/game/engine';
import { REVIEW_ID } from '@/features/learning/srs';
import type { RoundResult } from '@/features/progress/store';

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
      <View className="items-center gap-1 pt-4">
        <Text variant="subhead">{categoryName}</Text>
        <Text
          variant="display"
          accessibilityLabel={`${total} puan`}
          className="text-[88px] leading-[90px]"
          style={{ fontVariant: ['tabular-nums'] }}>
          {total}
        </Text>
        <Text variant="caption">tur puanı</Text>
        {/* Yıldızlar: kadran çentiği gibi yükselen üç pirinç çubuk */}
        <View accessible accessibilityLabel={`${result.stars} / 3 yıldız`} className="mt-3 h-10 flex-row items-end gap-2">
          {[1, 2, 3].map((i) => (
            <View key={i} className={i <= result.stars ? 'bg-accent' : 'bg-foreground/15'} style={{ width: 12, height: 16 + i * 8, borderRadius: 2 }} />
          ))}
        </View>
        {result.newBest && result.correct > 0 && result.categoryId !== REVIEW_ID ? (
          <Text variant="label" className="mt-2 text-primary">
            Bu kategoride yeni rekor
          </Text>
        ) : null}
      </View>

      <StatRow>
        <StatTile value={String(result.correct)} label="Doğru" />
        <StatTile value={String(result.wrong)} label="Yanlış" />
        <StatTile value={String(result.empty)} label="Boş" />
      </StatRow>

      <LearningNote mastered={result.learned.mastered} toReview={result.learned.toReview} />

      <View className="gap-3">
        {leveledUp ? (
          <Text variant="title1" className="text-primary">
            Seviye atladın: {level.name}
          </Text>
        ) : null}
        <View className="flex-row items-center justify-between">
          <Text variant="label">
            Seviye {level.number}, {level.name}
          </Text>
          <Text variant="label" className="text-primary">
            +{total} XP{result.bonus ? ` (süre +${result.bonus})` : ''}
          </Text>
        </View>
        <Progress
          value={level.xp / level.xpForNext}
          className="h-1 rounded-none bg-foreground/15"
          indicatorClassName="bg-accent"
          accessibilityLabel={`Seviye ilerlemesi, ${level.xp} / ${level.xpForNext} XP`}
        />
      </View>
    </View>
  );
}

/** Aralıklı tekrarın oyuncuya görünen yüzü: bu tur neyi kalıcılaştırdı, neyi yarın soracağız. */
function LearningNote({ mastered, toReview }: { mastered: number; toReview: number }) {
  const title = mastered > 0 ? `${mastered} kelime öğrenildi listene girdi` : 'Kelimeler hafızana yerleşiyor';
  const body =
    toReview > 0
      ? `Bilemediğin ${toReview} kelime yarın Günlük tekrar turunda yeniden sorulacak.`
      : 'Doğru bildiklerin birkaç gün sonra yeniden sorulacak; arayla hatırlanan kelime kalıcı olur.';
  return (
    <View accessible className="gap-1 border-y border-border py-3">
      <Text variant="bodyStrong">{title}</Text>
      <Text variant="subhead">{body}</Text>
    </View>
  );
}
