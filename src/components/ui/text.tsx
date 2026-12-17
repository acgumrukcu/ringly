import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Text as RNText, type Role } from 'react-native';

/**
 * Tip ölçeği. Ekranlarda ham `text-[17px]` ya da `font-bold` YAZMA; variant seç.
 * Renk tonu className ile verilir: `text-muted-foreground`, `text-primary` ...
 */
const textVariants = cva('text-foreground', {
  variants: {
    variant: {
      display: 'font-display text-display',
      title1: 'font-display text-title1',
      title2: 'font-sans-bold text-title2',
      title3: 'font-sans-bold text-title3',
      body: 'font-sans text-body',
      bodyStrong: 'font-sans-semibold text-body',
      callout: 'font-sans-medium text-callout',
      subhead: 'font-sans text-subhead text-muted-foreground',
      label: 'font-sans-semibold text-label',
      caption: 'font-sans-medium text-caption text-muted-foreground',
      /** Skor, XP, sayaç: rakamlar sabit genişlikte, zıplamaz. */
      numeric: 'font-display text-title2 tracking-[0.5px]',
    },
  },
  defaultVariants: { variant: 'body' },
});

type TextVariant = NonNullable<VariantProps<typeof textVariants>['variant']>;

const ROLE: Partial<Record<TextVariant, Role>> = {
  display: 'heading',
  title1: 'heading',
  title2: 'heading',
  title3: 'heading',
};

/** Büyük başlıklar Dynamic Type ile taşmasın diye sınırlanır; gövde metni sınırsız büyür. */
const MAX_SCALE: Partial<Record<TextVariant, number>> = {
  display: 1.3,
  title1: 1.3,
  numeric: 1.3,
  label: 1.6,
  caption: 1.6,
};

/** Button gibi kapsayıcıların içteki metne renk/boyut iletmesi için. */
export const TextClassContext = React.createContext<string | undefined>(undefined);

export type TextProps = React.ComponentProps<typeof RNText> & VariantProps<typeof textVariants>;

export function Text({ className, variant, style, ...props }: TextProps) {
  const inherited = React.useContext(TextClassContext);
  const v = variant ?? 'body';
  return (
    <RNText
      role={ROLE[v]}
      maxFontSizeMultiplier={MAX_SCALE[v]}
      style={[v === 'numeric' && { fontVariant: ['tabular-nums'] }, style]}
      className={cn(textVariants({ variant }), inherited, className)}
      {...props}
    />
  );
}

export { textVariants };
