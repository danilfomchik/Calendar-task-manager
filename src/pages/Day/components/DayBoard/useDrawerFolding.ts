import {useCallback, useEffect, useMemo, useState} from 'react';

import {TDetailKey} from './MobileDetails/types';
import {DRAWER_ORDER, EMPTY_PLAN, TBlockSize, planFolds} from './drawerFolds';

const FOLDED_KEY = 'dayDrawerFolded';

const readFolded = (): TDetailKey[] => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(FOLDED_KEY) ?? '[]');

    return Array.isArray(stored) ? DRAWER_ORDER.filter(key => stored.includes(key)) : [];
  } catch {
    return [];
  }
};

const writeFolded = (keys: TDetailKey[]) => {
  try {
    localStorage.setItem(FOLDED_KEY, JSON.stringify(keys));
  } catch {
    // storage unavailable: the choice just lasts for this visit
  }
};

const isSameSize = (a?: TBlockSize | null, b?: TBlockSize | null) =>
  a === b || (!!a && !!b && a.chrome === b.chrome && a.body === b.body);

// The Details drawer's smart folding (lg and up). Blocks report their sizes and the drawer its room; the plan says
// which blocks fold and which one is cut short. Hand folds are remembered across days and visits; automatic folds never
// are. Touching a block (focus, a press, unfolding it) makes it the active one, which is never folded for the user.
export const useDrawerFolding = (isEnabled: boolean, canFold: Record<TDetailKey, boolean>) => {
  const [manualFolded, setManualFolded] = useState(readFolded);
  const [active, setActive] = useState<TDetailKey | null>(null);
  const [sizes, setSizes] = useState<Partial<Record<TDetailKey, TBlockSize>>>({});
  const [available, setAvailable] = useState<number | null>(null);
  const [isAnimated, setIsAnimated] = useState(false);

  const plan = useMemo(
    () => (isEnabled && available !== null ? planFolds({sizes, canFold, available, manualFolded, active}) : EMPTY_PLAN),
    [isEnabled, available, sizes, canFold, manualFolded, active],
  );

  // let the first plan settle unanimated, then animate every later fold
  const hasPlan = isEnabled && available !== null;
  useEffect(() => {
    if (!hasPlan) return setIsAnimated(false);

    const frame = requestAnimationFrame(() => setIsAnimated(true));

    return () => cancelAnimationFrame(frame);
  }, [hasPlan]);

  const reportSize = useCallback((key: TDetailKey, size: TBlockSize | null) => {
    setSizes(prev => {
      if (isSameSize(prev[key], size)) return prev;

      const next = {...prev};
      if (size) next[key] = size;
      else delete next[key];

      return next;
    });
  }, []);

  const touch = useCallback((key: TDetailKey) => setActive(prev => (prev === key ? prev : key)), []);

  const toggle = (key: TDetailKey) => {
    const isFolded = plan.folded.includes(key);
    const next = isFolded ? manualFolded.filter(folded => folded !== key) : [...manualFolded, key];

    setManualFolded(next);
    writeFolded(next);
    // unfolding claims the room: the others fold around it
    if (isFolded) setActive(key);
  };

  return {plan, isAnimated, reportSize, setAvailable, touch, toggle};
};
