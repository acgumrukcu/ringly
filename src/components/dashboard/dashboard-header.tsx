import { Avatar } from '@/components/auth/avatar';
import { Text } from '@/components/ui/text';
import { useAuth } from '@/features/auth/store';
import type { DashboardData } from '@/features/dashboard/types';
import { router } from 'expo-router';
import * as React from 'react';
import { Pressable, View } from 'react-native';

function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 6) return 'İyi geceler';
  if (h < 12) return 'Günaydın';
  if (h < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

/** Ekranın başlığı oyuncunun seviyesidir: büyük dar rakam + unvan. */
export function DashboardHeader({ level }: { level: DashboardData['level'] }) {
  const { status, user } = useAuth();
  const first = status === 'signedIn' ? user?.name?.split(' ')[0] : null;
  return (
    <View className="flex-row items-start justify-between gap-4 pt-2">
      <View accessible accessibilityRole="header" accessibilityLabel={`Seviye ${level.number}, ${level.name}`} className="flex-1">
        <Text variant="subhead">{first ? `${greeting()}, ${first}` : greeting()}</Text>
        <View className="flex-row items-baseline gap-3">
          <Text variant="display">Seviye {level.number}</Text>
          <Text variant="title2" className="font-display text-[26px] text-primary">
            {level.name}
          </Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={status === 'signedIn' ? 'Hesap' : 'Hesap, misafir: ilerlemeni kaydetmek için giriş yap'}
        onPress={() => router.push('/account')}
        className="mt-1 h-11 w-11 items-center justify-center rounded-full active:opacity-80">
        <Avatar name={user?.name} url={user?.avatarUrl} size={44} />
        {status !== 'signedIn' ? (
          <View className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-background bg-accent" />
        ) : null}
      </Pressable>
    </View>
  );
}
