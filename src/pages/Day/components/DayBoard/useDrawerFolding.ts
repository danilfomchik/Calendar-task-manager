import {useEffect, useMemo, useState} from 'react';

import {readPreference, writePreference} from '@/services/storage';
import {StorageKeys} from '@/types/types';

import {DETAIL_ORDER} from './constants';
import {TDetailKey} from './types';

type TDrawerFoldingOptions = {
  // folding runs only where the drawer exists (lg and up)
  isEnabled: boolean;
  // a block that cannot fold (the Day note, which has no header) has nothing to fold; a stored fold for it is ignored
  canFold: Record<TDetailKey, boolean>;
};

const readFolded = (): TDetailKey[] => {
  const stored = readPreference(StorageKeys.dayDrawerFolded, []);

  return Array.isArray(stored) ? DETAIL_ORDER.filter(key => stored.includes(key)) : [];
};

// The Details drawer's folding (lg and up). Only the user folds: the drawer scrolls with the page, so nothing folds to
// make room, and nothing folds by itself. Hand folds are remembered across days and visits.
export const useDrawerFolding = ({isEnabled, canFold}: TDrawerFoldingOptions) => {
  const [manualFolded, setManualFolded] = useState(readFolded);
  const [isAnimated, setIsAnimated] = useState(false);

  const folded = useMemo(
    () => (isEnabled ? DETAIL_ORDER.filter(key => canFold[key] && manualFolded.includes(key)) : []),
    [isEnabled, canFold, manualFolded],
  );

  // let the first render settle unanimated (a page opening on folded blocks does not play them), then animate folds
  useEffect(() => {
    if (!isEnabled) return setIsAnimated(false);

    const frame = requestAnimationFrame(() => setIsAnimated(true));

    return () => cancelAnimationFrame(frame);
  }, [isEnabled]);

  const toggle = (key: TDetailKey) => {
    const next = folded.includes(key) ? manualFolded.filter(folded => folded !== key) : [...manualFolded, key];

    setManualFolded(next);
    writePreference(StorageKeys.dayDrawerFolded, next);
  };

  return {folded, isAnimated, toggle};
};
