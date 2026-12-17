import { DarkTheme, DefaultTheme, type Theme } from 'expo-router/react-navigation';

/**
 * global.css token'larının JS aynası. Yalnızca className alamayan yerlerde kullan:
 * react-navigation teması, react-native-svg fill/stroke, StatusBar, ActivityIndicator.
 * Değerler global.css ile birebir aynı olmalı.
 */
export const THEME = {
  light: {
    background: '#E7EBEE',
    foreground: '#14234F',
    card: '#F6F8FA',
    primary: '#1D3FAE',
    primaryForeground: '#F1F4FF',
    secondary: '#DCE2EC',
    muted: '#DDE2E7',
    mutedForeground: '#56627F',
    accent: '#E9C46A',
    accentForeground: '#14234F',
    hero: '#1D3FAE',
    success: '#1E8A55',
    warning: '#C98A12',
    destructive: '#C8412F',
    border: '#C9D0DA',
    input: '#14234F',
    ring: '#1D3FAE',
    dial: '#1D3FAE',
    dialRim: '#16318A',
    dialForeground: '#E6ECFF',
    dialCorrect: '#86E7B0',
    dialWrong: '#FF9A8A',
    face: '#F3F5F7',
  },
  dark: {
    background: '#0F1733',
    foreground: '#E7ECF7',
    card: '#172146',
    primary: '#7D97F2',
    primaryForeground: '#0F1733',
    secondary: '#222D57',
    muted: '#1B254D',
    mutedForeground: '#A3AECB',
    accent: '#E9C46A',
    accentForeground: '#14234F',
    hero: '#1E3A9E',
    success: '#4FCB8A',
    warning: '#E7B24A',
    destructive: '#F1806F',
    border: '#2C3866',
    input: '#A3AECB',
    ring: '#7D97F2',
    dial: '#2447C4',
    dialRim: '#16318A',
    dialForeground: '#E6ECFF',
    dialCorrect: '#86E7B0',
    dialWrong: '#FF9A8A',
    face: '#1A2550',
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
