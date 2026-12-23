import { ResultSummary } from '@/components/result/result-summary';
import { WordReviewRow } from '@/components/result/word-review-row';
import { Button } from '@/components/ui/button';
import { Screen, Section } from '@/components/ui/screen';
import { roundName } from '@/features/learning/srs';
import { maybeAskForRating } from '@/features/review/ask-rating';
import { getLastResult, useProgress } from '@/features/progress/store';
import { Redirect, router } from 'expo-router';
import { House, RotateCcw } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

export default function ResultScreen() {
  const { xp, games } = useProgress();
  const result = getLastResult();
  // İyi geçen bir turdan sonra, sonuç ekranı okunduktan biraz sonra değerlendirme iste.
  React.useEffect(() => {
    if (!result) return;
    const t = setTimeout(() => void maybeAskForRating(result, games), 1800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.clientId]);
  const name = result ? roundName(result.categoryId) : undefined;
  if (!result || !name) return <Redirect href="/" />;

  // Bilinmeyenler önce: tekrar edilmesi gerekenler listenin başında.
  const order = result.words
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
            onPress={() => router.replace(`/play/${result.categoryId}`)}
          />
        </View>
      }>
      <ResultSummary result={result} categoryName={name} totalXp={xp} />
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
