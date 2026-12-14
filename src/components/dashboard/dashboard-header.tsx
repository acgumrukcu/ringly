import { Avatar } from '@/components/auth/avatar';
import { Text } from '@/components/ui/text';
import { useAuth } from '@/features/auth/store';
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

export function DashboardHeader() {
  const { status, user } = useAuth();
  const first = status === 'signedIn' ? user?.name?.split(' ')[0] : null;
  return (
    <View className="flex-row items-center justify-between gap-4 pt-2">
      <View className="flex-1 gap-0.5">
        <Text variant="subhead">{first ? `${greeting()}, ${first}` : greeting()}</Text>
        <Text variant="display">Bugün</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={status === 'signedIn' ? 'Hesap' : 'Hesap, misafir: ilerlemeni kaydetmek için giriş yap'}
        onPress={() => router.push('/account')}
        className="h-11 w-11 items-center justify-center rounded-full active:opacity-80">
        <Avatar name={user?.name} url={user?.avatarUrl} size={44} />
        {status !== 'signedIn' ? (
          <View className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-background bg-accent" />
        ) : null}
      </Pressable>
    </View>
  );
}
