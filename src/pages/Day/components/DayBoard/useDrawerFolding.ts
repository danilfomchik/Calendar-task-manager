import {useEffect, useMemo, useState} from 'react';

import {readPreference, writePreference} from '@/services/storage';
import {StorageKeys} from '@/types/types';

import {DETAIL_META, DETAIL_ORDER} from './constants';
import {TDetailKey} from './types';

type TDrawerFoldingOptions = {
  // folding runs only where the drawer exists (lg and up)
  isEnabled: boolean;
};

const readFolded = (): TDetailKey[] => {
  const stored = readPreference(StorageKeys.dayDrawerFolded, []);

  return Array.isArray(stored) ? DETAIL_ORDER.filter(key => stored.includes(key)) : [];
};

// The Details drawer's folding (lg and up). Only the user folds: the drawer scrolls with the page, so nothing folds to
// make room, and nothing folds by itself. Hand folds are remembered across days and visits; a stored fold for a block
// that cannot fold (DETAIL_META, the Day note) is ignored.
export const useDrawerFolding = ({isEnabled}: TDrawerFoldingOptions) => {
  const [manualFolded, setManualFolded] = useState(readFolded);
  const [isAnimated, setIsAnimated] = useState(false);

  const folded = useMemo(
    () => (isEnabled ? DETAIL_ORDER.filter(key => DETAIL_META[key].canFold && manualFolded.includes(key)) : []),
    [isEnabled, manualFolded],
  );

  // let the first render settle unanimated (a page opening on folded blocks does not play them), then animate folds
  useEffect(() => {
    if (!isEnabled) return setIsAnimated(false);

    const frame = requestAnimationFrame(() => setIsAnimated(true));

    return () => cancelAnimationFrame(frame);
  }, [isEnabled]);

  const toggle = (key: TDetailKey) => {
    const next = folded.includes(key) ? manualFolded.filter(foldedKey => foldedKey !== key) : [...manualFolded, key];

    setManualFolded(next);
    writePreference(StorageKeys.dayDrawerFolded, next);
  };

  return {folded, isAnimated, toggle};
};
