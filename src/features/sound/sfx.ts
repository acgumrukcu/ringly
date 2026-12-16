import AsyncStorage from '@react-native-async-storage/async-storage';
import * as React from 'react';

/**
 * Oyun ses efektleri. Sesler kodla sentezlendi (scripts/make-sounds.py) → telifsiz.
 *
 * - Sesler önceden yüklenir; çalma anında gecikme olmasın diye her biri için tek bir oyuncu tutulur.
 * - Telefon sessizdeyse (iOS zil anahtarı) çalmaz; arka plandaki müziği durdurmaz, üstüne karışır.
 * - expo-audio native bir modüldür: bu modülü içermeyen eski bir derlemede sessizce devre dışı kalır.
 * - Oyuncu "Ses efektleri"ni kapatabilir (Hesap ekranı); tercih cihazda saklanır.
 */

const SOURCES = {
  tick: require('../../../assets/sounds/tick.wav'),
  tickUrgent: require('../../../assets/sounds/tick-urgent.wav'),
  start: require('../../../assets/sounds/start.wav'),
  correct: require('../../../assets/sounds/correct.wav'),
  wrong: require('../../../assets/sounds/wrong.wav'),
  timeUp: require('../../../assets/sounds/time-up.wav'),
} as const;

export type Sfx = keyof typeof SOURCES;

const VOLUME: Record<Sfx, number> = {
  tick: 0.45,
  tickUrgent: 0.7,
  start: 0.7,
  correct: 0.8,
  wrong: 0.7,
  timeUp: 0.8,
};

type Player = { volume: number; seekTo(s: number): Promise<void> | void; play(): void; release?(): void };
type AudioModule = {
  createAudioPlayer(source: number): Player;
  setAudioModeAsync(mode: Record<string, unknown>): Promise<void>;
};

let audio: AudioModule | null | undefined;
function loadAudio(): AudioModule | null {
  if (audio !== undefined) return audio;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    audio = require('expo-audio') as AudioModule;
  } catch {
    audio = null;
  }
  return audio;
}

const players: Partial<Record<Sfx, Player>> = {};
let prepared = false;

/** Sesleri yükle. Tur ekranı açılırken çağrılır; tekrar çağrılması zararsızdır. */
export function prepareSfx() {
  if (prepared) return;
  const a = loadAudio();
  if (!a) return;
  prepared = true;
  try {
    a.setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {});
    (Object.keys(SOURCES) as Sfx[]).forEach((k) => {
      const p = a.createAudioPlayer(SOURCES[k]);
      p.volume = VOLUME[k];
      players[k] = p;
    });
  } catch {
    // Ses kurulamazsa oyun sessiz devam eder.
  }
}

export function playSfx(name: Sfx) {
  if (!state.enabled) return;
  prepareSfx();
  const p = players[name];
  if (!p) return;
  try {
    // Aynı ses art arda çalınırsa (ör. her saniye tık) baştan başlat.
    void Promise.resolve(p.seekTo(0)).catch(() => {});
    p.play();
  } catch {
    // yok say
  }
}

/* ---------- Ayar: ses efektleri açık/kapalı ---------- */

const KEY = 'ringly.settings.sfx.v1';
const state = { enabled: true, loaded: false };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

AsyncStorage.getItem(KEY)
  .then((v) => {
    if (v === '0') state.enabled = false;
  })
  .catch(() => {})
  .finally(() => {
    state.loaded = true;
    emit();
  });

export function setSfxEnabled(enabled: boolean) {
  state.enabled = enabled;
  emit();
  AsyncStorage.setItem(KEY, enabled ? '1' : '0').catch(() => {});
  if (enabled) playSfx('correct');
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useSfxEnabled() {
  return React.useSyncExternalStore(subscribe, () => state.enabled, () => state.enabled);
}
