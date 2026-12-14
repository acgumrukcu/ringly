import { ICON } from '@/lib/tokens';
import { cn } from '@/lib/utils';
import type { LucideIcon, LucideProps } from 'lucide-react-native';
import { cssInterop } from 'nativewind';
import * as React from 'react';

type IconProps = LucideProps & { as: LucideIcon; tokenSize?: keyof typeof ICON };

function IconImpl({ as: IconComponent, tokenSize = 'md', size, strokeWidth = 2, ...props }: IconProps) {
  return <IconComponent size={size ?? ICON[tokenSize]} strokeWidth={strokeWidth} {...props} />;
}

cssInterop(IconImpl, {
  className: { target: 'style', nativeStyleToProp: { height: 'size', width: 'size' } },
});

/**
 * Tek ikon ailesi: lucide-react-native, çizgi kalınlığı 2.
 * Renk className ile token'dan gelir: <Icon as={Flame} className="text-accent" />
 * Yanında görünür metin olan ikonlar dekoratiftir → erişilebilirlikten gizlenir.
 */
export function Icon({ className, ...props }: IconProps) {
  return (
    <IconImpl
      className={cn('text-foreground', className)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      {...props}
    />
  );
}
