import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import type { DashboardData } from '@/features/dashboard/types';
import * as React from 'react';
import { View } from 'react-native';

type Props = { review: DashboardData['review']; onStart: () => void };

/**
 * Günlük tekrar: aralıklı tekrarın ana ekrandaki kapısı.
 * Vadesi gelen kelime varsa büyük sayı + pirinç düğme; yoksa yarını haber veren tek satır.
 * Hiç kelime görülmemişse (ilk tur öncesi) çizilmez.
 */
export function ReviewCard({ review, onStart }: Props) {
  if (review.seen === 0) return null;

  if (review.due === 0) {
    return (
      <View accessible className="gap-0.5 border-y border-border py-3">
        <Text variant="bodyStrong">Bugünkü tekrarın tamam</Text>
        <Text variant="subhead">
          {review.tomorrow > 0
            ? `Yarın ${review.tomorrow} kelimenin tekrar zamanı gelecek.`
            : 'Yeni bir kategoriyle kelime havuzunu büyütebilirsin.'}
        </Text>
      </View>
    );
  }

  return (
    <Card padding="lg" className="gap-4">
      <View className="flex-row items-center gap-4" accessible accessibilityLabel={`Günlük tekrar: ${review.due} kelimenin tekrar zamanı geldi`}>
        <Text
          variant="display"
          className="min-w-[76px] text-center text-[64px] leading-[68px] text-primary"
          style={{ fontVariant: ['tabular-nums'] }}>
          {review.due}
        </Text>
        <View className="flex-1 gap-0.5">
          <Text variant="caption">Günlük tekrar</Text>
          <Text variant="title3">Tekrar zamanı gelen kelimeler</Text>
          <Text variant="subhead">Arayla hatırlanan kelime kalıcı olur. Bugün tekrar et, unutmadan pekişsin.</Text>
        </View>
      </View>
      <Button label="Tekrar turunu başlat" variant="accent" block onPress={onStart} />
    </Card>
  );
}
