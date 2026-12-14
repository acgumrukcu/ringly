import { DarkTheme, DefaultTheme, type Theme } from 'expo-router/react-navigation';

/**
 * global.css token'larının JS aynası. Yalnızca className alamayan yerlerde kullan:
 * react-navigation teması, react-native-svg fill/stroke, StatusBar, ActivityIndicator.
 * Değerler global.css ile birebir aynı olmalı.
 */
export const THEME = {
  light: {
    background: 'hsl(180 20% 97%)',
    foreground: 'hsl(186 45% 10%)',
    card: 'hsl(0 0% 100%)',
    primary: 'hsl(184 62% 22%)',
    primaryForeground: 'hsl(180 30% 98%)',
    secondary: 'hsl(182 22% 92%)',
    muted: 'hsl(180 14% 93%)',
    mutedForeground: 'hsl(186 10% 36%)',
    accent: 'hsl(48 92% 63%)',
    hero: 'hsl(184 62% 22%)',
    success: 'hsl(142 66% 32%)',
    warning: 'hsl(38 92% 50%)',
    destructive: 'hsl(358 70% 50%)',
    border: 'hsl(182 16% 87%)',
    ring: 'hsl(184 62% 32%)',
  },
  dark: {
    background: 'hsl(186 40% 6%)',
    foreground: 'hsl(180 20% 95%)',
    card: 'hsl(186 32% 10%)',
    primary: 'hsl(178 55% 52%)',
    primaryForeground: 'hsl(186 45% 8%)',
    secondary: 'hsl(186 25% 16%)',
    muted: 'hsl(186 22% 14%)',
    mutedForeground: 'hsl(182 12% 68%)',
    accent: 'hsl(48 90% 60%)',
    hero: 'hsl(184 48% 17%)',
    success: 'hsl(142 55% 45%)',
    warning: 'hsl(38 90% 55%)',
    destructive: 'hsl(358 75% 62%)',
    border: 'hsl(186 20% 20%)',
    ring: 'hsl(178 55% 52%)',
  },
} as const;

export type ThemeColors = { [K in keyof typeof THEME.light]: string };
export type ColorSchemeName = keyof typeof THEME;

export const NAV_THEME: Record<ColorSchemeName, Theme> = {
  light: {
    ...DefaultTheme,
    colors: {
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },
  dark: {
    ...DarkTheme,
    colors: {
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
};
