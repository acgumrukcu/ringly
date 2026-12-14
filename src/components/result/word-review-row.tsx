import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';
import type { LetterState } from '@/features/dashboard/types';
import type { Word } from '@/features/game/data';
import { cn } from '@/lib/utils';
import * as Speech from 'expo-speech';
import { Volume2 } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

const STATE: Record<LetterState, { bg: string; fg: string; label: string }> = {
  correct: { bg: 'bg-success', fg: 'text-success-foreground', label: 'Doğru' },
  wrong: { bg: 'bg-destructive', fg: 'text-destructive-foreground', label: 'Yanlış' },
  passed: { bg: 'bg-warning', fg: 'text-warning-foreground', label: 'Boş' },
  idle: { bg: 'bg-warning', fg: 'text-warning-foreground', label: 'Boş' },
};

export function WordReviewRow({ word, state }: { word: Word; state: LetterState }) {
  const s = STATE[state];
  const answer = word.answers[0];
  return (
    <View className="min-h-[68px] flex-row items-center gap-3 rounded-lg border-hairline border-border bg-card py-2 pl-3 pr-2">
      <View
        accessible
        accessibilityLabel={`${word.letter}, ${s.label}`}
        className={cn('h-9 w-9 items-center justify-center rounded-full', s.bg)}>
        <Text variant="label" className={cn('font-display text-callout', s.fg)}>
          {word.letter}
        </Text>
      </View>
      <View className="flex-1 gap-0.5">
        <Text variant="bodyStrong">{answer}</Text>
        <Text variant="subhead" numberOfLines={2}>
          {word.meaning}
        </Text>
      </View>
      <IconButton
        icon={Volume2}
        variant="ghost"
        accessibilityLabel={`${answer} kelimesini dinle`}
        onPress={() => {
          Speech.stop();
          Speech.speak(answer, { language: 'en-US', rate: 0.9 });
        }}
      />
    </View>
  );
}
