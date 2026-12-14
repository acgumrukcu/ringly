import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { RotateCw, WifiOff, type LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  /** Neden boş + ne yapılabilir. Tek cümle, en fazla iki satır. */
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
};

/**
 * Boş durum asla "Veri yok" demez. Ne olduğunu söyler ve tek bir sonraki adım sunar.
 */
export function EmptyState({ icon, title, description, actionLabel, onAction, className }: EmptyStateProps) {
  return (
    <View className={cn('items-center gap-4 rounded-lg border-hairline border-dashed border-border px-6 py-10', className)}>
      <View className="h-16 w-16 items-center justify-center rounded-full bg-secondary">
        <Icon as={icon} tokenSize="xl" className="text-primary" />
      </View>
      <View className="items-center gap-1">
        <Text variant="title3" className="text-center">
          {title}
        </Text>
        <Text variant="subhead" className="max-w-[280px] text-center">
          {description}
        </Text>
      </View>
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}

export function ErrorState({ onRetry, message }: { onRetry: () => void; message?: string }) {
  return (
    <View accessibilityRole="alert" className="items-center gap-4 px-6 py-10">
      <View className="h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
        <Icon as={WifiOff} tokenSize="xl" className="text-destructive" />
      </View>
      <View className="items-center gap-1">
        <Text variant="title3">Bağlantı kurulamadı</Text>
        <Text variant="subhead" className="max-w-[280px] text-center">
          {message ?? 'İlerlemen güvende. İnternet bağlantını kontrol edip tekrar dene.'}
        </Text>
      </View>
      <Button label="Tekrar dene" icon={RotateCw} variant="secondary" onPress={onRetry} />
    </View>
  );
}
