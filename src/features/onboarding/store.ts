import AsyncStorage from '@react-native-async-storage/async-storage';
import * as React from 'react';

/**
 * Tanıtım turu görüldü mü? Cihazda saklanır (hesaba bağlı değil).
 * İlk açılışta `hydrated` olana kadar yönlendirme beklemeli (bkz. _layout).
 */
const KEY = 'ringly.onboarded.v1';
const state = { done: false, hydrated: false };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

AsyncStorage.getItem(KEY)
  .then((v) => {
    state.done = v === '1';
  })
  .catch(() => {})
  .finally(() => {
    state.hydrated = true;
    emit();
  });

export function finishOnboarding() {
  if (state.done) return;
  state.done = true;
  emit();
  AsyncStorage.setItem(KEY, '1').catch(() => {});
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useOnboarding() {
  const done = React.useSyncExternalStore(subscribe, () => state.done, () => state.done);
  const hydrated = React.useSyncExternalStore(subscribe, () => state.hydrated, () => state.hydrated);
  return { done, hydrated };
}
