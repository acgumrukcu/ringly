import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { View, type ViewProps } from 'react-native';

/**
 * Panel: porselen yüzey + ince kenar; gölge yok (gölge yalnızca kadranda).
 * Liste içeriği için panel yığını değil, `Rows` (çizgili satırlar) kullan.
 * Panel içinde panel YOK.
 */
const cardVariants = cva('rounded-lg', {
  variants: {
    variant: {
      surface: 'border border-border bg-card',
      muted: 'bg-muted',
      /** Ekran başına en fazla bir "hero" kart. */
      hero: 'bg-hero',
    },
    padding: { none: 'p-0 overflow-hidden', md: 'p-4', lg: 'p-5' },
  },
  defaultVariants: { variant: 'surface', padding: 'md' },
});

export type CardProps = ViewProps & VariantProps<typeof cardVariants>;

export function Card({ className, variant, padding, ...props }: CardProps) {
  return <View className={cn(cardVariants({ variant, padding }), className)} {...props} />;
}
