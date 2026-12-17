import { PressableScale } from '@/components/ui/pressable-scale';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import * as React from 'react';
import { View } from 'react-native';

type Option<T extends string> = { value: T; label: string; hint?: string };

type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  accessibilityLabel: string;
};

/** Birbirini dışlayan 2–4 seçenek: alet panelindeki sürgülü anahtar gibi. Her parça ≥ 48pt yüksek. */
export function Segmented<T extends string>({ options, value, onChange, accessibilityLabel }: Props<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel} className="flex-row overflow-hidden rounded-md border-2 border-foreground">
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <PressableScale
            key={o.value}
            haptic
            accessibilityRole="radio"
            accessibilityState={{ selected: on, checked: on }}
            accessibilityLabel={o.hint ? `${o.label}, ${o.hint}` : o.label}
            onPress={() => onChange(o.value)}
            className={cn('min-h-12 flex-1 items-center justify-center px-2 py-1.5', i > 0 && 'border-l-2 border-foreground', on && 'bg-foreground')}>
            <Text variant="label" className={on ? 'text-background' : 'text-foreground'}>
              {o.label}
            </Text>
            {o.hint ? (
              <Text variant="caption" className={on ? 'text-background/75' : 'text-muted-foreground'}>
                {o.hint}
              </Text>
            ) : null}
          </PressableScale>
        );
      })}
    </View>
  );
}
