import type { RoundResult } from '@/features/progress/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';

/**
 * Uygulama içi değerlendirme isteği (Google Play'in kendi penceresi).
 * Yalnızca iyi bir anda sorulur: en az 3. tur, 2+ yıldız. En fazla 60 günde bir.
 * Google kotası pencerenin her zaman açılmasını garanti etmez; açılmazsa sessizce geçer.
 */
const KEY = 'ringly.ratingAskedAt';
const GAP_MS = 60 * 864e5;

export async function maybeAskForRating(result: RoundResult, totalGames: number) {
  try {
    if (totalGames < 3 || result.stars < 2) return;
    const last = Number((await AsyncStorage.getItem(KEY)) ?? 0);
    if (Date.now() - last < GAP_MS) return;
    if (!(await StoreReview.isAvailableAsync()) || !(await StoreReview.hasAction())) return;
    await AsyncStorage.setItem(KEY, String(Date.now()));
    await StoreReview.requestReview();
  } catch {
    // Değerlendirme isteği hiçbir zaman oyunu bozmamalı.
  }
}
