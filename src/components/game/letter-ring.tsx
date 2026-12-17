import { Text } from '@/components/ui/text';
import type { LetterState } from '@/features/dashboard/types';
import { EASING } from '@/lib/tokens';
import { cn } from '@/lib/utils';
import * as React from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const N = AZ.length;
const STEP = 360 / N;

// Kadran üstündeki harf rengi. Tam sınıf adları (Tailwind dinamik birleştirmeyi taramaz).
const TONE: Record<LetterState | 'active', string> = {
  idle: 'text-dial-foreground/80',
  active: 'text-accent',
  correct: 'text-dial-correct',
  wrong: 'text-dial-wrong line-through',
  passed: 'text-dial-foreground/45',
};

type Props = {
  states: LetterState[];
  index: number;
  /** Kadranın porselen yüzüne çizilir (süre, anlam, geri bildirim). */
  children: React.ReactNode;
  /** Ekran okuyucu etiketi. Verilmezse oyun durumu okunur (doğru/yanlış sayısı, sıradaki harf). */
  accessibilityLabel?: string;
  /** Kadranın en büyük boyutu (pt). */
  maxSize?: number;
};

/**
 * Kadran: 26 harf kobalt bir halkaya kazınmış gibi dizilir; halka döner ve sıradaki harf
 * tepedeki pirinç ibrenin altına gelir. Kullanılabilir alanın kısa kenarına göre ölçeklenir:
 * klavye açılınca küçülür, tablette büyür.
 *
 * Kural (SKILL.md): Animated.View'lara className verilmez; dönen katman yalnızca style alır,
 * harflerin rengi içteki düz Text'te.
 */
export function LetterRing({ states, index, children, accessibilityLabel, maxSize = 440 }: Props) {
  const [size, setSize] = React.useState(0);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize(Math.floor(Math.min(width, height, maxSize)));
  };

  // Geometri: ibre için üstte pay bırak, kadran kalan kareye oturur.
  const pointer = Math.max(14, size * 0.05);
  const D = size - pointer * 1.4;
  const band = D * 0.165;
  const face = D - band * 2;
  const r = D / 2 - band / 2;
  const fontSize = Math.max(14, band * 0.52);

  // Dönüş: her zaman ileri (saat yönünün tersine) döner; Z'den paslanan harflere dönerken de
  // geriye sarmak yerine turu tamamlar. Toplam açı birikir, böylece animasyon kısa yolu izler.
  const reduce = useReducedMotion();
  const rot = useSharedValue(-index * STEP);
  const prev = React.useRef(index);
  React.useEffect(() => {
    const delta = (index - prev.current + N) % N;
    prev.current = index;
    if (delta === 0) return;
    const target = rot.value - delta * STEP;
    rot.value = reduce ? target : withTiming(target, { duration: 420, easing: EASING.standard });
  }, [index, reduce, rot]);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value}deg` }] }));

  const counts = {
    correct: states.filter((s) => s === 'correct').length,
    wrong: states.filter((s) => s === 'wrong').length,
  };

  return (
    <View testID="letter-ring" className="flex-1 items-center justify-center self-stretch" onLayout={onLayout}>
      {size > 0 ? (
        <View
          accessible
          accessibilityLabel={accessibilityLabel ?? `Kadran: ${counts.correct} doğru, ${counts.wrong} yanlış. Sıradaki harf ${AZ[index]}.`}
          style={{ width: size, height: size, alignItems: 'center' }}>
          {/* Pirinç ibre: sabit, kadranın tepesini gösterir. */}
          <View importantForAccessibility="no-hide-descendants" style={{ height: pointer * 1.4, justifyContent: 'flex-end' }}>
            <View
              className="border-t-accent"
              style={{
                width: 0,
                height: 0,
                borderLeftWidth: pointer * 0.62,
                borderRightWidth: pointer * 0.62,
                borderTopWidth: pointer,
                borderLeftColor: 'transparent',
                borderRightColor: 'transparent',
              }}
            />
          </View>

          {/* Kadran gövdesi: tek fiziksel gölge burada. */}
          <View
            className="items-center justify-center rounded-full border-4 border-dial-rim bg-dial"
            style={{
              width: D,
              height: D,
              shadowColor: '#14234F',
              shadowOpacity: 0.28,
              shadowRadius: 18,
              shadowOffset: { width: 0, height: 12 },
              elevation: 10,
            }}>
            {/* Dönen harf katmanı */}
            <Animated.View
              importantForAccessibility="no-hide-descendants"
              style={[{ position: 'absolute', left: -4, top: -4, width: D, height: D }, spin]}>
              {AZ.split('').map((ch, i) => {
                const a = (i / N) * Math.PI * 2 - Math.PI / 2;
                const x = D / 2 + r * Math.cos(a);
                const y = D / 2 + r * Math.sin(a);
                const active = i === index && (states[i] === 'idle' || states[i] === 'passed');
                const cell = band;
                return (
                  <View
                    key={ch}
                    style={{
                      position: 'absolute',
                      left: x - cell / 2,
                      top: y - cell / 2,
                      width: cell,
                      height: cell,
                      alignItems: 'center',
                      justifyContent: 'center',
                      transform: [{ rotate: `${i * STEP}deg` }],
                    }}>
                    <Text
                      maxFontSizeMultiplier={1}
                      className={cn('font-display', TONE[active ? 'active' : states[i]])}
                      style={{ fontSize: active ? fontSize * 1.22 : fontSize, lineHeight: fontSize * 1.3 }}>
                      {ch}
                    </Text>
                  </View>
                );
              })}
              {/* Harfler arası ince çentikler: kadran işçiliği */}
              {AZ.split('').map((ch, i) => {
                const a = ((i + 0.5) / N) * Math.PI * 2 - Math.PI / 2;
                const rr = D / 2 - 7;
                return (
                  <View
                    key={`t${ch}`}
                    className="bg-dial-foreground/30"
                    style={{
                      position: 'absolute',
                      left: D / 2 + rr * Math.cos(a) - 1,
                      top: D / 2 + rr * Math.sin(a) - 3,
                      width: 2,
                      height: 6,
                      borderRadius: 1,
                      transform: [{ rotate: `${(i + 0.5) * STEP}deg` }],
                    }}
                  />
                );
              })}
            </Animated.View>

            {/* Porselen yüz */}
            <View className="items-center justify-center overflow-hidden rounded-full bg-face" style={{ width: face, height: face }}>
              {children}
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}
