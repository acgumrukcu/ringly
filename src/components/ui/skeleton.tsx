import { cn } from '@/lib/utils';
import * as React from 'react';
import { View, type ViewProps } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

/**
 * Yükleme yer tutucusu. Gerçek içeriğin ölçülerini birebir taklit eder
 * (aynı yükseklik, aynı radius, aynı boşluklar) ki içerik gelince layout zıplamasın.
 * Nabız NativeWind'in `animate-pulse` sınıfıyla (native + web); azaltılmış harekette durur.
 */
export function Skeleton({ className, ...props }: ViewProps & { className?: string }) {
  const reduce = useReducedMotion();
  return <View className={cn('rounded-md bg-muted', !reduce && 'animate-pulse', className)} {...props} />;
}

/** Ekran okuyuculara tek bir "Yükleniyor" duyurusu yapan sarmalayıcı. */
export function SkeletonGroup({ children, label = 'Yükleniyor' }: { children: React.ReactNode; label?: string }) {
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityState={{ busy: true }}>
      {children}
    </View>
  );
}
