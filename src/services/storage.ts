import {StorageKeys} from '@/types/types';

export const getLocalStoredValues = (key: StorageKeys, defaultValues?: unknown) => {
  const storedValues = localStorage.getItem(key);
  const parsedValues = storedValues ? JSON.parse(storedValues) : defaultValues;

  return parsedValues;
};

// A stored UI preference, or the fallback when it is missing, unreadable or storage is unavailable. The caller checks
// the shape: `unknown` because anything may be in storage.
export const readPreference = (key: StorageKeys, fallback: unknown): unknown => {
  try {
    const stored = localStorage.getItem(key);

    return stored === null ? fallback : JSON.parse(stored);
  } catch {
    return fallback;
  }
};

// Stores a UI preference; when storage is unavailable the choice just lasts for this visit
export const writePreference = (key: StorageKeys, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable
  }
};
