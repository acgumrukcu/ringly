import { cn } from '@/lib/utils';
import * as Haptics from 'expo-haptics';
import * as React from 'react';
import { Pressable, type GestureResponderEvent, type PressableProps } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

export type PressableScaleProps = PressableProps & {
  className?: string;
  /** Basışta hafif titreşim. Birincil eylemlerde ve seçimlerde aç; liste satırlarında kapalı tut. */
  haptic?: boolean;
};

/**
 * Basılabilir her yüzeyin temeli. Basınca 0.97'ye küçülür ve hafifçe solar; sınırlar değişmez.
 * Geri bildirim NativeWind `active:` sınıflarıyla verilir (Reanimated + className karışımı
 * native'de stilleri sildiği için burada Reanimated KULLANILMAZ — bkz. SKILL.md §5).
 * Azaltılmış hareket açıksa yalnızca opaklık değişir.
 */
export function PressableScale({ onPress, haptic, disabled, className, ...props }: PressableScaleProps) {
  const reduce = useReducedMotion();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={(e: GestureResponderEvent) => {
        if (haptic) Haptics.selectionAsync().catch(() => {});
        onPress?.(e);
      }}
      className={cn(reduce ? 'active:opacity-80' : 'active:scale-[0.97] active:opacity-90', className)}
      {...props}
    />
  );
}
