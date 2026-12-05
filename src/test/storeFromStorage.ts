import {loadPreloadedState} from '@/redux/hydration';
import {setupStore} from '@/redux/store';
import {StorageKeys} from '@/types/types';

export type TStorageSnapshot = Partial<Record<StorageKeys, unknown>>;

// Writes a snapshot to localStorage, the way the app's listeners would have saved it
export const seedStorage = (snapshot: TStorageSnapshot) => {
  Object.entries(snapshot).forEach(([key, value]) => localStorage.setItem(key, JSON.stringify(value)));
};

// The store as the app builds it at start-up: hydrated from whatever is in localStorage now
export const buildStoreFromStorage = (snapshot: TStorageSnapshot = {}) => {
  seedStorage(snapshot);

  return setupStore(loadPreloadedState());
};

// What the listeners saved under a key, parsed (undefined when nothing is saved)
export const readStorage = (key: StorageKeys): unknown => {
  const stored = localStorage.getItem(key);

  return stored === null ? undefined : JSON.parse(stored);
};
