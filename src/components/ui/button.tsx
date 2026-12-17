import { Icon } from '@/components/ui/icon';
import { PressableScale, type PressableScaleProps } from '@/components/ui/pressable-scale';
import { Text, TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import type { LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { ActivityIndicator, View } from 'react-native';

/**
 * Kadran dili: düğmeler alet panelindeki tuşlar gibi; dolu ya da 2pt mürekkep çerçeveli.
 * Ekranda en fazla BİR `primary` (veya `accent`) buton olur. Geri kalanı secondary/outline/ghost.
 * Yükseklikler 4pt ızgarada ve hepsi ≥ 44pt.
 */
const buttonVariants = cva('flex-row items-center justify-center gap-2 rounded-md', {
  variants: {
    variant: {
      primary: 'bg-primary',
      /** Pirinç tuş: oyundaki ana eylem (Gönder). */
      accent: 'border-2 border-foreground bg-accent dark:border-accent',
      secondary: 'border-2 border-foreground/85 bg-transparent',
      outline: 'border border-border bg-transparent',
      ghost: 'bg-transparent',
      destructive: 'bg-destructive',
      /** Onay diyaloglarında ikincil yıkıcı eylem (Çık, Sil). */
      destructiveSoft: 'border-2 border-destructive bg-transparent',
    },
    size: {
      sm: 'h-11 px-4',
      md: 'h-12 px-5',
      lg: 'h-14 px-6 rounded-lg',
    },
    block: { true: 'self-stretch', false: '' },
  },
  defaultVariants: { variant: 'primary', size: 'md', block: false },
});

const buttonTextVariants = cva('font-sans-semibold', {
  variants: {
    variant: {
      primary: 'text-primary-foreground',
      accent: 'text-accent-foreground',
      secondary: 'text-foreground',
      outline: 'text-foreground',
      ghost: 'text-primary',
      destructive: 'text-destructive-foreground',
      destructiveSoft: 'text-destructive',
    },
    size: { sm: 'text-subhead', md: 'text-callout', lg: 'text-body' },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
});

export type ButtonProps = Omit<PressableScaleProps, 'children'> &
  VariantProps<typeof buttonVariants> & {
    label: string;
    icon?: LucideIcon;
    /** Lucide dışı bir ikon (ör. marka logosu). `icon` ile birlikte verilirse bu kazanır. */
    leading?: React.ReactNode;
    loading?: boolean;
  };

export function Button({ label, icon, leading, loading, variant, size, block, className, disabled, haptic = true, ...props }: ButtonProps) {
  const textClass = buttonTextVariants({ variant, size });
  return (
    <PressableScale
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled || !!loading, busy: !!loading }}
      disabled={disabled || loading}
      haptic={haptic}
      className={cn(buttonVariants({ variant, size, block }), (disabled || loading) && 'opacity-50', className)}
      {...props}>
      <TextClassContext.Provider value={textClass}>
        {loading ? (
          <View className="h-6 w-6 items-center justify-center">
            <ActivityIndicator size="small" />
          </View>
        ) : leading ? (
          leading
        ) : icon ? (
          <Icon as={icon} tokenSize="md" className={textClass} />
        ) : null}
        <Text variant="callout" numberOfLines={1}>
          {label}
        </Text>
      </TextClassContext.Provider>
    </PressableScale>
  );
}

export { buttonVariants };
