import { CategoryRow } from '@/components/dashboard/category-row';
import { ContinueCard } from '@/components/dashboard/continue-card';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { DashboardSkeleton } from '@/components/dashboard/dashboard-skeleton';
import { LevelCard } from '@/components/dashboard/level-card';
import { LevelPicker } from '@/components/dashboard/level-picker';
import { StatTile } from '@/components/dashboard/stat-tile';
import { Screen, Section } from '@/components/ui/screen';
import { Segmented } from '@/components/ui/segmented';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { useDashboard, type DemoState } from '@/features/dashboard/use-dashboard';
import { PACE_LABEL, PACE_SECONDS, type LevelId, type Pace } from '@/features/game/data';
import { setPace } from '@/features/progress/store';
import { router, useLocalSearchParams } from 'expo-router';
import { CircleDashed } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

const PACES: Pace[] = ['relaxed', 'normal', 'fast'];
/** Oturum boyunca seçili seviye (ekran yeniden açılınca korunur). */
let lastLevel: LevelId | null = null;

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * Ekran dosyası yalnızca kompozisyon yapar: veri hook'tan, parçalar bileşenlerden.
 * Stil, renk, veri dönüşümü burada yazılmaz.
 */
export default function DashboardScreen() {
  const { demo } = useLocalSearchParams<{ demo?: DemoState }>();
  const { status, data, pace, retry } = useDashboard(demo);
  const play = (id: string) => router.push(`/play/${id}`);

  // Varsayılan seviye: en son oynanan kategorinin seviyesi, yoksa A1.
  const lastPlayedLevel = data.categories.find((c) => c.id === data.lastRound?.categoryId)?.level as LevelId | undefined;
  const [level, setLevelState] = React.useState<LevelId>(lastLevel ?? lastPlayedLevel ?? 'A1');
  const setLevel = (l: LevelId) => {
    lastLevel = l;
    setLevelState(l);
  };
  // İlerleme yüklendikten sonra (ilk karede henüz yokken) son oynanan seviyeye geç; kullanıcı seçtiyse dokunma.
  React.useEffect(() => {
    if (lastLevel === null && lastPlayedLevel) setLevelState(lastPlayedLevel);
  }, [lastPlayedLevel]);
  const counts = React.useMemo(() => {
    const m: Partial<Record<LevelId, number>> = {};
    for (const c of data.categories) m[c.level as LevelId] = (m[c.level as LevelId] ?? 0) + 1;
    return m;
  }, [data.categories]);

  if (status === 'loading') {
    return (
      <Screen>
        <DashboardSkeleton />
      </Screen>
    );
  }

  if (status === 'error') {
    return (
      <Screen>
        <ErrorState onRetry={retry} />
      </Screen>
    );
  }

  const isNew = data.stats.games === 0;

  return (
    <Screen>
      <DashboardHeader />

      <LevelCard level={data.level} streakDays={data.streakDays} dailyGoal={data.dailyGoal} />

      {data.lastRound ? (
        <ContinueCard round={data.lastRound} onContinue={() => play(data.lastRound!.categoryId)} />
      ) : (
        <EmptyState
          icon={CircleDashed}
          title="İlk çemberini tamamla"
          description="26 harf, tek tur. Kolay bir kategoriyle başla; ilerlemen burada görünecek."
          actionLabel="Günlük Kelimeler ile başla"
          onAction={() => play('everyday')}
        />
      )}

      {!isNew ? (
        <View className="flex-row gap-3">
          <StatTile value={String(data.stats.games)} label="Oyun" />
          <StatTile value={String(data.stats.words)} label="Doğru kelime" />
          <StatTile value={`%${Math.round(data.stats.accuracy * 100)}`} label="İsabet" />
        </View>
      ) : null}

      <Section title="Tur süresi">
        <Segmented
          accessibilityLabel="Tur süresi"
          value={pace}
          onChange={setPace}
          options={PACES.map((p) => ({ value: p, label: PACE_LABEL[p], hint: fmt(PACE_SECONDS[p]) }))}
        />
      </Section>

      <Section title="Kategoriler">
        <View className="gap-3">
          <LevelPicker value={level} onChange={setLevel} counts={counts} />
          {data.categories
            .filter((c) => c.level === level)
            .map((c) => (
              <CategoryRow key={c.id} category={c} onPress={() => play(c.id)} />
            ))}
        </View>
      </Section>
    </Screen>
  );
}
