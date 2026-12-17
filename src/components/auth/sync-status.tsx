import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { syncNow, useSyncState, type SyncStatus } from '@/features/progress/sync';
import { cn } from '@/lib/utils';
import { CloudCheck, CloudOff, RefreshCw, TriangleExclamationPoint, type LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

const ago = (t: number) => {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 45) return 'az önce';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} dk önce`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} sa önce` : `${Math.round(h / 24)} gün önce`;
};

const VIEW: Record<Exclude<SyncStatus, 'off'>, { icon: LucideIcon; tone: string; text: (t: number | null) => string }> = {
  syncing: { icon: RefreshCw, tone: 'text-muted-foreground', text: () => 'Eşitleniyor…' },
  synced: { icon: CloudCheck, tone: 'text-success', text: (t) => `İlerlemen bulutta, ${t ? ago(t) : 'az önce'} eşitlendi` },
  offline: { icon: CloudOff, tone: 'text-warning', text: () => 'Çevrimdışı. İlerlemen telefonda, bağlantı gelince gönderilecek.' },
  error: { icon: TriangleExclamationPoint, tone: 'text-destructive', text: () => 'Eşitlenemedi. Biraz sonra tekrar dene.' },
};

/** Eşitleme durumu satırı + "Şimdi eşitle". Durum metinle de söylenir (renk tek gösterge değil). */
export function SyncStatusRow() {
  const { status, lastSyncedAt } = useSyncState();
  if (status === 'off') return null;
  const v = VIEW[status];
  return (
    <View className="flex-row items-center gap-3">
      <Icon as={v.icon} tokenSize="md" className={v.tone} />
      <Text variant="subhead" className={cn('flex-1', status !== 'synced' && 'text-foreground')} accessibilityLiveRegion="polite">
        {v.text(lastSyncedAt)}
      </Text>
      <Button label="Eşitle" variant="ghost" size="sm" icon={RefreshCw} haptic={false} loading={status === 'syncing'} onPress={() => void syncNow()} />
    </View>
  );
}
