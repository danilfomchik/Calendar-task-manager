import {useCallback, useEffect, useMemo, useState} from 'react';

import {TDateKey} from '@/services/dateUtils';
import {readPreference, writePreference} from '@/services/storage';
import {StorageKeys} from '@/types/types';

import {DETAIL_ORDER} from './constants';
import {TDetailKey} from './types';

type TDrawerFoldingOptions = {
  // folding runs only where the drawer exists (lg and up)
  isEnabled: boolean;
  // a block that cannot fold (the Day note, which has no header) has nothing to fold; a stored fold for it is ignored
  canFold: Record<TDetailKey, boolean>;
  // blocks with nothing worth their room (AI insight a Retry cannot fix now): folded from the start, like a hand fold
  // that is not remembered, until the user opens or retries one on this day
  quietKeys: TDetailKey[];
};

const readFolded = (): TDetailKey[] => {
  const stored = readPreference(StorageKeys.dayDrawerFolded, []);

  return Array.isArray(stored) ? DETAIL_ORDER.filter(key => stored.includes(key)) : [];
};

type TKeptByDay = {date: TDateKey; keys: TDetailKey[]};

// the kept blocks for `date`: a record from another day keeps none
const keptOn = (keptByDay: TKeptByDay, date: TDateKey) => (keptByDay.date === date ? keptByDay.keys : []);

// The Details drawer's folding (lg and up). Only the user folds: the drawer scrolls with the page, so nothing folds to
// make room. Hand folds are remembered across days and visits. A quiet block starts folded; the kept blocks (unfolded
// by hand or retried on this day) stay open, so a Retry that fails again does not fold the block away under the user.
// A new day starts with none kept.
export const useDrawerFolding = (date: TDateKey, {isEnabled, canFold, quietKeys}: TDrawerFoldingOptions) => {
  const [manualFolded, setManualFolded] = useState(readFolded);
  const [keptByDay, setKeptByDay] = useState<TKeptByDay>({date, keys: []});
  const kept = useMemo(() => keptOn(keptByDay, date), [keptByDay, date]);
  const [isAnimated, setIsAnimated] = useState(false);

  const folded = useMemo(
    () =>
      isEnabled
        ? DETAIL_ORDER.filter(
            key => canFold[key] && (manualFolded.includes(key) || (quietKeys.includes(key) && !kept.includes(key))),
          )
        : [],
    [isEnabled, canFold, manualFolded, quietKeys, kept],
  );

  // let the first render settle unanimated (a page opening on folded blocks does not play them), then animate folds
  useEffect(() => {
    if (!isEnabled) return setIsAnimated(false);

    const frame = requestAnimationFrame(() => setIsAnimated(true));

    return () => cancelAnimationFrame(frame);
  }, [isEnabled]);

  const keep = useCallback(
    (key: TDetailKey) =>
      setKeptByDay(prev => {
        const keys = keptOn(prev, date);
        if (prev.date === date && keys.includes(key)) return prev;

        return {date, keys: [...keys, key]};
      }),
    [date],
  );

  const release = useCallback(
    (key: TDetailKey) => setKeptByDay(prev => ({date, keys: keptOn(prev, date).filter(kept => kept !== key)})),
    [date],
  );

  const setFolded = (next: TDetailKey[]) => {
    setManualFolded(next);
    writePreference(StorageKeys.dayDrawerFolded, next);
  };

  // Unfolding keeps the block open for this day. Folding a quiet block again just lets it fall back to its quiet fold:
  // that is not a hand fold, so it is not remembered for other days
  const toggle = (key: TDetailKey) => {
    if (folded.includes(key)) {
      if (manualFolded.includes(key)) setFolded(manualFolded.filter(folded => folded !== key));
      keep(key);

      return;
    }

    if (!quietKeys.includes(key)) setFolded([...manualFolded, key]);
    release(key);
  };

  return {folded, isAnimated, keep, toggle};
};
