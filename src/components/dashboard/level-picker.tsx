import { Text } from '@/components/ui/text';
import { LEVELS, type LevelId } from '@/features/game/data';
import { cn } from '@/lib/utils';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

type Props = {
  value: LevelId;
  onChange: (id: LevelId) => void;
  /** Seviye başına kategori sayısı (ekran okuyucu için). */
  counts: Partial<Record<LevelId, number>>;
};

/**
 * Seviye seçici: kadran skalası gibi yatay bir dizin. Seçili seviyenin altında pirinç çizgi.
 * CEFR (A1–C1), sınavlar ve ekstra arasında ince dikey ayırıcı. Her hedef ≥ 44pt.
 */
export function LevelPicker({ value, onChange, counts }: Props) {
  const selected = LEVELS.find((l) => l.id === value) ?? LEVELS[0];
  return (
    <View className="gap-3">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        contentContainerClassName="items-stretch pr-4">
        {LEVELS.map((l, i) => {
          const on = l.id === value;
          const groupBreak = i > 0 && LEVELS[i - 1].group !== l.group;
          return (
            <React.Fragment key={l.id}>
              {groupBreak ? <View className="mx-2 my-3 w-px bg-border" /> : null}
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${l.title}, ${counts[l.id] ?? 0} kategori`}
                onPress={() => onChange(l.id)}
                className="min-h-11 min-w-11 items-center justify-end px-2.5 active:opacity-70">
                <Text
                  maxFontSizeMultiplier={1.3}
                  className={cn('font-display text-[26px] leading-[32px]', on ? 'text-foreground' : 'text-muted-foreground')}>
                  {l.label}
                </Text>
                <View className={cn('mt-1 h-1 w-full rounded-full', on ? 'bg-accent' : 'bg-transparent')} />
              </Pressable>
            </React.Fragment>
          );
        })}
      </ScrollView>
      <View>
        <Text variant="bodyStrong">{selected.title}</Text>
        <Text variant="subhead">{selected.description}</Text>
      </View>
    </View>
  );
}
