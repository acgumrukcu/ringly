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

/** Birbirini dışlayan 2–4 seçenek. Her parça ≥ 48pt yüksek. */
export function Segmented<T extends string>({ options, value, onChange, accessibilityLabel }: Props<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel} className="flex-row gap-1 rounded-lg bg-muted p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <PressableScale
            key={o.value}
            haptic
            accessibilityRole="radio"
            accessibilityState={{ selected: on, checked: on }}
            accessibilityLabel={o.hint ? `${o.label}, ${o.hint}` : o.label}
            onPress={() => onChange(o.value)}
            className={cn('min-h-12 flex-1 items-center justify-center rounded-md px-2 py-1.5', on && 'bg-card')}>
            <Text variant="label" className={on ? 'text-foreground' : 'text-muted-foreground'}>
              {o.label}
            </Text>
            {o.hint ? (
              <Text variant="caption" className={on ? 'text-muted-foreground' : 'text-muted-foreground/80'}>
                {o.hint}
              </Text>
            ) : null}
          </PressableScale>
        );
      })}
    </View>
  );
}
