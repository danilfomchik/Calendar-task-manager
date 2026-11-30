import {Dispatch, SetStateAction, useEffect, useState} from 'react';

// A value that clears itself (back to null) `ms` after it was set; setting a different value restarts the wait.
// For short-lived UI states: a nudge, a status message, a settle window.
export const useTransientValue = <T>(ms: number): [T | null, Dispatch<SetStateAction<T | null>>] => {
  const [value, setValue] = useState<T | null>(null);

  useEffect(() => {
    if (value === null) return;

    const timer = window.setTimeout(() => setValue(null), ms);

    return () => window.clearTimeout(timer);
  }, [value, ms]);

  return [value, setValue];
};
