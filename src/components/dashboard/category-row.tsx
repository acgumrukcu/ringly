import { Icon } from '@/components/ui/icon';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import type { Category, CategoryIcon, Tone } from '@/features/dashboard/types';
import { cn } from '@/lib/utils';
import {
  BookOpen,
  BookText,
  Briefcase,
  ChevronRight,
  ClipboardCheck,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  House,
  Laptop,
  Leaf,
  Lightbulb,
  MessageCircle,
  Newspaper,
  PawPrint,
  PenLine,
  Plane,
  Scale,
  School,
  ShoppingBag,
  Smile,
  Sparkles,
  Star,
  Trophy,
  Users,
  Utensils,
  type LucideIcon,
} from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

const ICONS: Record<CategoryIcon, LucideIcon> = {
  everyday: MessageCircle,
  food: Utensils,
  travel: Plane,
  business: Briefcase,
  genz: Sparkles,
  home: House,
  family: Users,
  animals: PawPrint,
  health: HeartPulse,
  school: School,
  shopping: ShoppingBag,
  emotions: Smile,
  nature: Leaf,
  sports: Trophy,
  tech: Laptop,
  society: Newspaper,
  science: FlaskConical,
  academic: BookOpen,
  abstract: Lightbulb,
  law: Scale,
  exam: ClipboardCheck,
  writing: PenLine,
  campus: GraduationCap,
  reading: BookText,
};

// Tailwind sınıfları dinamik birleştirilemez (`bg-tone-${n}` taranmaz) → tam sınıf adları tabloda.
const TONE: Record<Tone, { tile: string; fg: string; bar: string }> = {
  1: { tile: 'bg-tone-1/15', fg: 'text-tone-1', bar: 'bg-tone-1' },
  2: { tile: 'bg-tone-2/15', fg: 'text-tone-2', bar: 'bg-tone-2' },
  3: { tile: 'bg-tone-3/15', fg: 'text-tone-3', bar: 'bg-tone-3' },
  4: { tile: 'bg-tone-4/15', fg: 'text-tone-4', bar: 'bg-tone-4' },
  5: { tile: 'bg-tone-5/15', fg: 'text-tone-5', bar: 'bg-tone-5' },
};

export function CategoryRow({ category, onPress }: { category: Category; onPress: () => void }) {
  const t = TONE[category.tone];
  const started = category.solved > 0;
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={`${category.name}, ${category.levelLabel}, ${category.difficulty}. ${
        started ? `${category.solved} / ${category.total} kelime, ${category.stars} yıldız` : 'Henüz oynanmadı'
      }`}
      accessibilityHint="Turu başlatır"
      className="min-h-[76px] flex-row items-center gap-4 rounded-lg border-hairline border-border bg-card p-4">
      <View className={cn('h-12 w-12 items-center justify-center rounded-md', t.tile)}>
        <Icon as={ICONS[category.icon]} tokenSize="lg" className={t.fg} />
      </View>

      <View className="flex-1 gap-1.5">
        <View className="flex-row items-center gap-2">
          <Text variant="bodyStrong" numberOfLines={1} className="shrink">
            {category.name}
          </Text>
          <Stars count={category.stars} />
        </View>
        {started ? (
          <View className="flex-row items-center gap-3">
            <Progress
              value={category.solved / category.total}
              className="h-1.5 flex-1"
              indicatorClassName={t.bar}
              accessibilityLabel={`${category.name} ilerlemesi`}
            />
            <Text variant="caption" style={{ fontVariant: ['tabular-nums'] }}>
              {category.solved}/{category.total}
            </Text>
          </View>
        ) : (
          <Text variant="subhead" numberOfLines={1}>
            {category.subtitle}
          </Text>
        )}
      </View>

      <Icon as={ChevronRight} tokenSize="md" className="text-muted-foreground" />
    </PressableScale>
  );
}

function Stars({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <View className="flex-row gap-0.5">
      {[1, 2, 3].map((i) => (
        <Icon
          key={i}
          as={Star}
          size={12}
          strokeWidth={2.5}
          className={i <= count ? 'text-warning' : 'text-border'}
          fill={i <= count ? 'currentColor' : 'transparent'}
        />
      ))}
    </View>
  );
}
