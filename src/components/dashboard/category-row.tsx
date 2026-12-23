import { Icon } from '@/components/ui/icon';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Text } from '@/components/ui/text';
import type { Category, CategoryIcon } from '@/features/dashboard/types';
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

/**
 * Kategori satırı: kutu değil, çizgili listenin bir satırı (`CategoryList` kenarları çizer).
 * Solda tek renkli ikon, ortada ad + alt satır (ilerleme ya da açıklama), sağda yıldız çentikleri.
 */
export function CategoryRow({ category, onPress, first }: { category: Category; onPress: () => void; first?: boolean }) {
  const started = category.mastered + category.learning > 0;
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={`${category.name}, ${category.levelLabel}, ${category.difficulty}. ${
        started
          ? `${category.total} kelimeden ${category.mastered} öğrenildi, ${category.learning} çalışılıyor, ${category.stars} yıldız`
          : `${category.total} kelime, henüz oynanmadı`
      }`}
      accessibilityHint="Turu başlatır"
      className={cn('min-h-[72px] flex-row items-center gap-4 py-3 active:bg-foreground/5', !first && 'border-t border-border')}>
      <Icon as={ICONS[category.icon]} tokenSize="lg" className="text-primary" />

      <View className="flex-1 gap-1">
        <Text variant="bodyStrong" numberOfLines={1}>
          {category.name}
        </Text>
        {started ? (
          <View className="flex-row items-center gap-3">
            <MasteryBar mastered={category.mastered} learning={category.learning} total={category.total} />
            <Text variant="caption" style={{ fontVariant: ['tabular-nums'] }}>
              {category.mastered}/{category.total}
            </Text>
          </View>
        ) : (
          <Text variant="subhead" numberOfLines={1}>
            {category.subtitle}
          </Text>
        )}
      </View>

      <Stars count={category.stars} />
      <Icon as={ChevronRight} tokenSize="md" className="text-muted-foreground" />
    </PressableScale>
  );
}

/**
 * Öğrenme çubuğu: koyu kısım öğrenilen, açık kısım çalışılan kelimeler. Tek çizgi, köşesiz (kadran skalası gibi).
 */
export function MasteryBar({ mastered, learning, total, className }: { mastered: number; learning: number; total: number; className?: string }) {
  const pct = (n: number) => `${total ? Math.min(100, (n / total) * 100) : 0}%` as const;
  return (
    <View className={cn('h-1 flex-1 flex-row bg-foreground/15', className)} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View className="bg-primary" style={{ width: pct(mastered) }} />
      <View className="bg-primary/35" style={{ width: pct(learning) }} />
    </View>
  );
}

/** Yıldızlar kadran çentiği gibi: üç dikey çizgi, kazanılanlar pirinç. Hiç yoksa çizilmez. */
function Stars({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <View className="flex-row items-end gap-1" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {[1, 2, 3].map((i) => (
        <View key={i} className={i <= count ? 'bg-accent' : 'bg-foreground/15'} style={{ width: 4, height: 8 + i * 3, borderRadius: 1 }} />
      ))}
    </View>
  );
}

export function CategoryList({ children }: { children: React.ReactNode }) {
  return <View className="border-y border-border">{children}</View>;
}
