import { Easing } from 'react-native-reanimated';

/** Hareket süreleri (ms). Rastgele süre yazma; buradan seç. */
export const DURATION = {
  /** Basma geri bildirimi, toggle */
  fast: 120,
  /** Renk/opaklık geçişi, küçük öğe girişi */
  base: 200,
  /** Kart girişi, ilerleme çubuğu dolumu */
  slow: 320,
  /** Skeleton nabzı (yarım döngü) */
  pulse: 900,
} as const;

export const EASING = {
  standard: Easing.bezier(0.2, 0, 0, 1),
  exit: Easing.bezier(0.3, 0, 1, 1),
} as const;

/** Basınca küçülme yayı. Ölçek 0.97'nin altına inmez. */
export const PRESS_SPRING = { damping: 20, stiffness: 400, mass: 0.6 } as const;
export const PRESS_SCALE = 0.97;

/** Görseli 44pt'den küçük dokunma hedefleri için hitSlop. (24pt ikon + 10 × 2 = 44) */
export const HIT_SLOP_ICON = { top: 10, bottom: 10, left: 10, right: 10 } as const;

/** İkon boyutları (pt). */
export const ICON = { sm: 16, md: 20, lg: 24, xl: 28 } as const;
