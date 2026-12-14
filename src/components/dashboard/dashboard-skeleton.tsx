import { Skeleton, SkeletonGroup } from '@/components/ui/skeleton';
import * as React from 'react';
import { View } from 'react-native';

/** Gerçek dashboard ile aynı iskelet: aynı yükseklikler, aynı boşluklar (layout zıplamaz). */
export function DashboardSkeleton() {
  return (
    <SkeletonGroup label="Pano yükleniyor">
      <View className="gap-8">
        <View className="flex-row items-center justify-between pt-2">
          <View className="gap-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-9 w-28" />
          </View>
          <Skeleton className="h-11 w-11 rounded-full" />
        </View>
        <Skeleton className="h-[216px] rounded-lg" />
        <Skeleton className="h-[152px] rounded-lg" />
        <View className="flex-row gap-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[76px] flex-1 rounded-lg" />
          ))}
        </View>
        <View className="gap-3">
          <Skeleton className="h-5 w-24" />
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[76px] rounded-lg" />
          ))}
        </View>
      </View>
    </SkeletonGroup>
  );
}
