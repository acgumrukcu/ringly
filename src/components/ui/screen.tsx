import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import * as React from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ScreenProps = {
  children: React.ReactNode;
  /** Varsayılan true. Sabit düzenli ekranlarda (oyun) false: içerik flex-1 olur. */
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Başparmak bölgesinde sabit eylem çubuğu. Alt güvenli alanı kendisi ekler. */
  footer?: React.ReactNode;
  className?: string;
};

/**
 * Her ekranın kökü. Güvenli alanı, 20pt yatay kenar boşluğunu ve
 * bölümler arası 32pt dikey ritmi tek yerde uygular.
 * Tablette içerik 640pt'de ortalanır (okunabilir satır uzunluğu).
 */
export function Screen({ children, scroll = true, refreshing, onRefresh, footer, className }: ScreenProps) {
  const width = 'w-full max-w-[640px] self-center px-5';
  return (
    <SafeAreaView edges={footer ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']} className="flex-1 bg-background">
      {scroll ? (
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}>
          <View className={cn(width, 'gap-8 pt-2', footer ? 'pb-6' : 'pb-12', className)}>{children}</View>
        </ScrollView>
      ) : (
        <View className={cn(width, 'flex-1 pt-2', className)}>{children}</View>
      )}
      {footer ? (
        <View className="border-t-hairline border-border bg-background">
          <View className={cn(width, 'pt-3 pb-2')}>{footer}</View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

/** Bölüm başlığı + isteğe bağlı sağ eylem. Başlık ile içerik arası 12pt. */
export function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <View className="gap-3">
      <View className="min-h-11 flex-row items-center justify-between">
        <Text variant="title2" className="font-display text-[26px] leading-[30px]">
          {title}
        </Text>
        {action}
      </View>
      {children}
    </View>
  );
}
