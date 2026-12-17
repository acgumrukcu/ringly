import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Lightbulb, SkipForward } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

type Props = {
  locked: boolean;
  canHint: boolean;
  onPass: () => void;
  onHint: () => void;
  /** Kompakt: üst çubukta, küçük butonlar (klavye açıkken / kısa ekranda). */
  compact?: boolean;
};

/** Pas + İpucu. Normalde cevap kutusunun altında tam genişlik, kompakt modda üst çubukta. */
export function RoundActions({ locked, canHint, onPass, onHint, compact }: Props) {
  const size = compact ? 'sm' : 'md';
  return (
    <View className={cn('flex-row gap-2', !compact && 'w-full')}>
      <Button
        label="Pas"
        icon={SkipForward}
        variant="secondary"
        size={size}
        className={cn(!compact && 'flex-1')}
        onPress={onPass}
        disabled={locked}
      />
      <Button
        label={compact ? 'İpucu' : 'İpucu (−5)'}
        accessibilityLabel="İpucu, 5 puan düşer"
        icon={Lightbulb}
        variant="secondary"
        size={size}
        className={cn(!compact && 'flex-1')}
        onPress={onHint}
        disabled={locked || !canHint}
        haptic={false}
      />
    </View>
  );
}
