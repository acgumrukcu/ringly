import * as React from 'react';
import { StyleSheet, View, useColorScheme, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  interpolateColor,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

/**
 * Açılış animasyonu. Yerel (statik) splash'in hemen ardından aynı karede başlar:
 * aynı arka plan, aynı boyutta halka ve "R" (assets/splash-icon*.png ile birebir; scripts/make-splash.py).
 * Sonra halka hafifçe büyür, sarı "aktif harf" çemberde döner ve arkasında yeşil bir iz bırakır.
 * Uygulama hazır olunca (font + oturum + ilerleme) ve en az bir tur döndükten sonra solarak kaybolur.
 *
 * Kurallar: Animated bileşenlerde className yok, yalnızca style (bkz. SKILL.md).
 * "Hareketi azalt" açıksa dönme yok; yalnızca kısa bir solma.
 */

const N = 26;
/** Yerel splash: 1024px görsel, içerik %64 ölçekli, imageWidth 160 → içerik kutusu 102.4dp. */
const BOX = 160 * 0.64;
const RADIUS = BOX * 0.35;
const DOT = BOX * 0.036 * 2;
const GROW = 1.35;
const LAP_MS = 1100;
const MIN_SHOW_MS = LAP_MS + 250;

export const SPLASH_COLORS = {
  light: { bg: '#F4F9F9', r: '#155A5E', idle: 'rgba(21,90,94,0.18)' },
  dark: { bg: '#091112', r: '#F3FBFA', idle: 'rgba(243,251,250,0.22)' },
} as const;
const HEAD = '#F7D94C';
const TRAIL = '#3DBA6A';

/** Fredoka SemiBold "R", 100×100 kutuya yerleştirilmiş (fontlar yüklenmeden çizilebilsin diye vektör). */
const R_PATH =
  'M41.05 66.03Q39.4 66.03 38.66 65.52Q37.93 65.02 37.77 64.19Q37.6 63.36 37.6 62.49V37.32Q37.6 36.45 37.77 35.67Q37.93 34.89 38.66 34.38Q39.4 33.87 41.1 33.87H50.67Q52.55 33.87 54.53 34.56Q56.51 35.25 58.17 36.68Q59.82 38.11 60.83 40.22Q61.85 42.34 61.85 45.24Q61.85 47.17 61.27 48.96Q60.7 50.76 59.55 52.27Q58.4 53.79 56.69 54.87Q54.99 55.95 52.78 56.41H44.6V62.53Q44.6 63.41 44.41 64.21Q44.23 65.02 43.49 65.52Q42.76 66.03 41.05 66.03ZM60.47 65.11Q58.76 66.35 57.75 66.07Q56.74 65.8 55.64 64.28L47.54 52.69L55.41 51.68L61.34 60.19Q62.12 61.29 62.33 62.07Q62.54 62.85 62.1 63.54Q61.66 64.23 60.47 65.11ZM44.6 49.51H50.99Q51.63 49.51 52.32 49.26Q53.01 49.01 53.57 48.5Q54.12 48 54.49 47.17Q54.85 46.34 54.85 45.19Q54.85 43.86 54.33 42.89Q53.8 41.92 52.83 41.4Q51.86 40.87 50.58 40.87H44.6Z';

type Props = {
  /** Uygulama çizilmeye hazır mı (font, oturum, ilerleme). */
  ready: boolean;
  /** İlk kare çizildi: yerel splash artık gizlenebilir. */
  onFirstFrame: () => void;
  /** Solma bitti: bileşen kaldırılabilir. */
  onDone: () => void;
};

export function AnimatedSplash({ ready, onFirstFrame, onDone }: Props) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = SPLASH_COLORS[scheme];
  const reduceMotion = useReducedMotion();

  const head = useSharedValue(0); // 0..N, döngüsel
  const reveal = useSharedValue(0); // 0: hepsi boş (yerel splash ile aynı) → 1: iz görünür
  const grow = useSharedValue(1);
  const exit = useSharedValue(0);

  const [minElapsed, setMinElapsed] = React.useState(false);
  const firstFrame = React.useRef(false);

  React.useEffect(() => {
    if (!reduceMotion) {
      grow.value = withTiming(GROW, { duration: 650, easing: Easing.out(Easing.cubic) });
      reveal.value = withDelay(120, withTiming(1, { duration: 350 }));
      head.value = withRepeat(withTiming(N, { duration: LAP_MS, easing: Easing.linear }), -1, false);
    }
    const t = setTimeout(() => setMinElapsed(true), reduceMotion ? 0 : MIN_SHOW_MS);
    return () => clearTimeout(t);
  }, [reduceMotion, grow, reveal, head]);

  React.useEffect(() => {
    if (!ready || !minElapsed) return;
    exit.value = withTiming(1, { duration: reduceMotion ? 180 : 320, easing: Easing.in(Easing.quad) }, (done) => {
      if (done) runOnJS(onDone)();
    });
  }, [ready, minElapsed, exit, onDone, reduceMotion]);

  const overlayStyle = useAnimatedStyle(() => ({ opacity: 1 - exit.value }));
  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: grow.value + exit.value * 0.25 }],
  }));

  const onLayout = (_: LayoutChangeEvent) => {
    if (firstFrame.current) return;
    firstFrame.current = true;
    // Bir sonraki karede yerel splash'i kaldır: JS karesi ekrana basılmış olsun.
    requestAnimationFrame(onFirstFrame);
  };

  return (
    <Animated.View
      pointerEvents={ready ? 'none' : 'auto'}
      onLayout={onLayout}
      style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: c.bg }, overlayStyle]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Ringly yükleniyor">
      <Animated.View style={[styles.box, ringStyle]}>
        {Array.from({ length: N }, (_, i) => (
          <Dot key={i} i={i} head={head} reveal={reveal} idle={c.idle} />
        ))}
        <Svg width={BOX} height={BOX} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
          <Path d={R_PATH} fill={c.r} />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

function Dot({ i, head, reveal, idle }: { i: number; head: SharedValue<number>; reveal: SharedValue<number>; idle: string }) {
  const a = (i / N) * 2 * Math.PI - Math.PI / 2;
  const left = BOX / 2 + RADIUS * Math.cos(a) - DOT / 2;
  const top = BOX / 2 + RADIUS * Math.sin(a) - DOT / 2;

  const style = useAnimatedStyle(() => {
    // d: baştaki sarı noktadan geriye doğru uzaklık (0 = baş, 1..9 = yeşil iz, sonrası boş)
    const d = (((head.value - i) % N) + N) % N;
    const lit = interpolateColor(d, [0, 0.9, 1.2, 4, 10], [HEAD, HEAD, TRAIL, TRAIL, idle]);
    const fade = interpolate(d, [1.2, 10], [1, 0.35], 'clamp');
    const color = interpolateColor(reveal.value, [0, 1], [idle, lit]);
    const scale = 1 + reveal.value * interpolate(d, [0, 0.9, 2, 3], [0.55, 0.45, 0.1, 0], 'clamp');
    return {
      backgroundColor: color,
      opacity: d < 1.2 ? 1 : 1 - reveal.value * (1 - fade) * 0.6,
      transform: [{ scale }],
    };
  });

  return <Animated.View style={[styles.dot, { left, top }, style]} />;
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', zIndex: 1000, elevation: 1000 },
  box: { width: BOX, height: BOX },
  dot: { position: 'absolute', width: DOT, height: DOT, borderRadius: DOT / 2 },
});
