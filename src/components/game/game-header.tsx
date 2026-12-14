import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';
import { Flame, X } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

type Props = {
  title: string;
  points: number;
  streak: number;
  onClose: () => void;
  /** Verilirse başlığın yerine çizilir (kompakt modda Pas / İpucu). */
  actions?: React.ReactNode;
};

export function GameHeader({ title, points, streak, onClose, actions }: Props) {
  return (
    <View className="flex-row items-center gap-3">
      <IconButton icon={X} accessibilityLabel="Turdan çık" onPress={onClose} />
      {actions ? (
        <View className="flex-1 flex-row">{actions}</View>
      ) : (
        <View className="flex-1 items-center">
          <Text variant="label" numberOfLines={1}>
            {title}
          </Text>
          <View className="min-h-4 flex-row items-center gap-1">
            {streak > 1 ? (
              <>
                <Icon as={Flame} tokenSize="sm" className="text-warning" />
                <Text variant="caption" className="text-foreground">
                  {streak}x seri
                </Text>
              </>
            ) : null}
          </View>
        </View>
      )}
      <View
        accessible
        accessibilityLabel={`${points} puan`}
        className="h-11 min-w-11 flex-row items-center justify-center gap-1 rounded-full bg-accent px-4">
        <Text variant="numeric" className="text-title3 text-accent-foreground">
          {points}
        </Text>
      </View>
    </View>
  );
}
