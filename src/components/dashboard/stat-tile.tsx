import { Text } from '@/components/ui/text';
import * as React from 'react';
import { View } from 'react-native';

/** Üçlü sayı satırı; kutusuz. Komşular arasında dikey çizgi `StatRow` ile çizilir. */
export function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} className="flex-1 gap-0.5">
      <Text variant="numeric" className="text-title1" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text variant="caption" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function StatRow({ children }: { children: React.ReactNode }) {
  const items = React.Children.toArray(children);
  return (
    <View className="flex-row border-y border-border py-4">
      {items.map((c, i) => (
        <React.Fragment key={i}>
          {i > 0 ? <View className="mx-4 w-px bg-border" /> : null}
          {c}
        </React.Fragment>
      ))}
    </View>
  );
}
