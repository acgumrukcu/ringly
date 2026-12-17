import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';
import type { LetterState } from '@/features/dashboard/types';
import type { Word } from '@/features/game/data';
import { cn } from '@/lib/utils';
import * as Speech from 'expo-speech';
import { Volume2 } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

// Harf, kadrandaki gibi: durumuna göre renkli, çerçeveli küçük bir pul.
const STATE: Record<LetterState, { ring: string; fg: string; label: string }> = {
  correct: { ring: 'border-success', fg: 'text-success', label: 'Doğru' },
  wrong: { ring: 'border-destructive', fg: 'text-destructive', label: 'Yanlış' },
  passed: { ring: 'border-foreground/30', fg: 'text-muted-foreground', label: 'Boş' },
  idle: { ring: 'border-foreground/30', fg: 'text-muted-foreground', label: 'Boş' },
};

export function WordReviewRow({ word, state, first }: { word: Word; state: LetterState; first?: boolean }) {
  const s = STATE[state];
  const answer = word.answers[0];
  return (
    <View className={cn('min-h-[68px] flex-row items-center gap-3 py-2', !first && 'border-t border-border')}>
      <View
        accessible
        accessibilityLabel={`${word.letter}, ${s.label}`}
        className={cn('h-10 w-10 items-center justify-center rounded-full border-2', s.ring)}>
        <Text variant="label" className={cn('font-display text-[22px] leading-[26px]', s.fg)}>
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
