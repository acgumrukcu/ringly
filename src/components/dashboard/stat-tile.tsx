import { Text } from '@/components/ui/text';
import * as React from 'react';
import { View } from 'react-native';

/** Üçlü satırda eşit genişlikte; sayı büyük, etiket küçük. Kenarlık yok — muted yüzey. */
export function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} className="flex-1 gap-1 rounded-lg bg-muted px-3 py-4">
      <Text variant="numeric" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text variant="caption" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}
