import { ResultSummary } from '@/components/result/result-summary';
import { WordReviewRow } from '@/components/result/word-review-row';
import { Button } from '@/components/ui/button';
import { Screen, Section } from '@/components/ui/screen';
import { getCategory } from '@/features/game/data';
import { getLastResult, useProgress } from '@/features/progress/store';
import { Redirect, router } from 'expo-router';
import { House, RotateCcw } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

export default function ResultScreen() {
  const { xp } = useProgress();
  const result = getLastResult();
  const category = result ? getCategory(result.categoryId) : undefined;
  if (!result || !category) return <Redirect href="/" />;

  // Bilinmeyenler önce: tekrar edilmesi gerekenler listenin başında.
  const order = category.words
    .map((word, i) => ({ word, state: result.letters[i] }))
    .sort((a, b) => Number(a.state === 'correct') - Number(b.state === 'correct'));

  return (
    <Screen
      footer={
        <View className="flex-row gap-2">
          <Button label="Ana sayfa" icon={House} variant="secondary" size="lg" className="flex-1" onPress={() => router.replace('/')} />
          <Button
            label="Tekrar oyna"
            icon={RotateCcw}
            variant="accent"
            size="lg"
            className="flex-1"
            onPress={() => router.replace(`/play/${category.id}`)}
          />
        </View>
      }>
      <ResultSummary result={result} categoryName={category.name} totalXp={xp} />
      <Section title="Kelimeleri tekrar et">
        <View className="border-y border-border">
          {order.map(({ word, state }, i) => (
            <WordReviewRow key={word.letter} first={i === 0} word={word} state={state} />
          ))}
        </View>
      </Section>
    </Screen>
  );
}
