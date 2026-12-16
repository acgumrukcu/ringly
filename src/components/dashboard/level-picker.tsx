import { Text } from '@/components/ui/text';
import { LEVELS, type LevelGroup, type LevelId } from '@/features/game/data';
import { cn } from '@/lib/utils';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

const GROUP_LABEL: Record<LevelGroup, string> = { cefr: 'Seviye', exam: 'Sınav', extra: '' };

type Props = {
  value: LevelId;
  onChange: (id: LevelId) => void;
  /** Seviye başına kategori sayısı (chip'te küçük rakam olarak). */
  counts: Partial<Record<LevelId, number>>;
};

/**
 * Seviye seçici: A1…C1 | YDS, IELTS, TOEFL | Ekstra. Yatay kaydırılır; her chip 44pt yüksekliğinde.
 * Seçilenin başlığı ve açıklaması altta tek satırda gösterilir.
 */
export function LevelPicker({ value, onChange, counts }: Props) {
  const selected = LEVELS.find((l) => l.id === value) ?? LEVELS[0];
  const groups: LevelGroup[] = ['cefr', 'exam', 'extra'];

  return (
    <View className="gap-2">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        contentContainerClassName="items-center gap-2 pr-4">
        {groups.map((g, gi) => (
          <React.Fragment key={g}>
            {gi > 0 ? <View className="mx-1 h-6 w-px bg-border" /> : null}
            {GROUP_LABEL[g] ? (
              <Text variant="caption" className="mr-0.5 uppercase tracking-wider">
                {GROUP_LABEL[g]}
              </Text>
            ) : null}
            {LEVELS.filter((l) => l.group === g).map((l) => {
              const on = l.id === value;
              return (
                <Pressable
                  key={l.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${l.title}, ${counts[l.id] ?? 0} kategori`}
                  onPress={() => onChange(l.id)}
                  className={cn(
                    'min-h-11 min-w-11 flex-row items-center justify-center gap-1.5 rounded-full border-hairline px-4 active:opacity-80',
                    on ? 'border-primary bg-primary' : 'border-border bg-card'
                  )}>
                  <Text variant="callout" className={cn('font-sans-bold', on ? 'text-primary-foreground' : 'text-foreground')}>
                    {l.label}
                  </Text>
                  <Text variant="caption" className={on ? 'text-primary-foreground/80' : 'text-muted-foreground'}>
                    {counts[l.id] ?? 0}
                  </Text>
                </Pressable>
              );
            })}
          </React.Fragment>
        ))}
      </ScrollView>
      <Text variant="subhead" numberOfLines={2}>
        <Text variant="subhead" className="font-sans-semibold text-foreground">
          {selected.title}
        </Text>
        {' · '}
        {selected.description}
      </Text>
    </View>
  );
}
