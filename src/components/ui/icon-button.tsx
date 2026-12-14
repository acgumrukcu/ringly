import { Icon } from '@/components/ui/icon';
import { PressableScale, type PressableScaleProps } from '@/components/ui/pressable-scale';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

type IconButtonProps = Omit<PressableScaleProps, 'children'> & {
  icon: LucideIcon;
  /** Zorunlu: ikon-only kontrolün ekran okuyucu adı. */
  accessibilityLabel: string;
  variant?: 'ghost' | 'secondary';
  /** Okunmamış/rozet noktası. Renk tek gösterge olmasın diye label'a da yaz. */
  dot?: boolean;
};

/** 44×44 sabit dokunma alanı; görsel ikon 24pt. */
export function IconButton({ icon, variant = 'secondary', dot, className, ...props }: IconButtonProps) {
  return (
    <PressableScale
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full',
        variant === 'secondary' && 'bg-secondary',
        className
      )}
      {...props}>
      <Icon as={icon} tokenSize="lg" className="text-foreground" />
      {dot ? (
        <View className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2 border-secondary bg-destructive" />
      ) : null}
    </PressableScale>
  );
}
