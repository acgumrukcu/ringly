import { Linking } from 'react-native';

/** Herkese açık yasal sayfalar (GitHub Pages, docs/ klasörü). Play Console'daki adreslerle aynı olmalı. */
export const LINKS = {
  privacy: 'https://acgumrukcu.github.io/ringly/privacy.html',
  deleteAccount: 'https://acgumrukcu.github.io/ringly/delete-account.html',
  support: 'mailto:parsdizayn@gmail.com',
} as const;

export const openLink = (url: string) => Linking.openURL(url).catch(() => {});
