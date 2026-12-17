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
import Svg, { Circle, Path } from 'react-native-svg';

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
const DOT = BOX * 0.03 * 2;
const GROW = 1.35;
const LAP_MS = 1100;
const MIN_SHOW_MS = LAP_MS + 250;

export const SPLASH_COLORS = {
  light: { bg: '#E7EBEE', r: '#14234F', idle: 'rgba(230,236,255,0.35)', dial: '#1D3FAE', rim: '#16318A', face: '#F3F5F7' },
  dark: { bg: '#0F1733', r: '#E7ECF7', idle: 'rgba(230,236,255,0.35)', dial: '#2447C4', rim: '#16318A', face: '#1A2550' },
} as const;
/** Pirinç baş ve açık yeşil iz: oyundaki aktif harf ve doğru cevap renkleri. */
const HEAD = '#E9C46A';
const TRAIL = '#86E7B0';

/** Big Shoulders Display Black "R", 100×100 kutuya yerleştirilmiş (fontlar yüklenmeden çizilebilsin diye vektör). */
const R_PATH =
  'M42.14 65V35H49.38Q53.58 35 55.45 36.7Q57.31 38.39 57.44 42.31Q57.48 43.36 57.49 44.15Q57.5 44.94 57.49 45.73Q57.48 46.51 57.44 47.56Q57.37 50 56.63 51.56Q55.89 53.11 54.33 53.94L57.86 65H51.89L49.04 54.88H47.77V65ZM47.77 49.92H49.38Q50.56 49.92 51.16 49.38Q51.76 48.84 51.82 47.86Q51.88 46.94 51.89 45.94Q51.91 44.94 51.89 43.93Q51.88 42.93 51.82 42.01Q51.76 41.02 51.16 40.48Q50.56 39.95 49.38 39.95H47.77Z';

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
        {/* Kadran gövdesi: kobalt halka + porselen yüz + pirinç ibre (scripts/make-splash.py ile birebir) */}
        <Svg width={BOX} height={BOX} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
          <Circle cx={50} cy={50} r={42} fill={c.dial} stroke={c.rim} strokeWidth={1.6} />
          <Circle cx={50} cy={50} r={28.5} fill={c.face} />
        </Svg>
        {Array.from({ length: N }, (_, i) => (
          <Dot key={i} i={i} head={head} reveal={reveal} idle={c.idle} />
        ))}
        <Svg width={BOX} height={BOX} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
          <Path d={R_PATH} fill={c.r} />
          <Path d="M45 2 L55 2 L50 9.5 Z" fill={HEAD} />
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
