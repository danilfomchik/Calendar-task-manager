import {useCallback, useEffect, useMemo, useState} from 'react';

import {TDateKey} from '@/services/dateUtils';
import {readPreference, writePreference} from '@/services/storage';
import {StorageKeys} from '@/types/types';

import {DETAIL_ORDER} from './constants';
import {EMPTY_PLAN, TBlockSize, planFolds} from './drawerFolds';
import {TDetailKey} from './types';

const readFolded = (): TDetailKey[] => {
  const stored = readPreference(StorageKeys.dayDrawerFolded, []);

  return Array.isArray(stored) ? DETAIL_ORDER.filter(key => stored.includes(key)) : [];
};

const isSameSize = (a?: TBlockSize | null, b?: TBlockSize | null) =>
  a === b || (!!a && !!b && a.chrome === b.chrome && a.body === b.body);

// The Details drawer's smart folding (lg and up). Blocks report their sizes and the drawer its room; the plan says
// which blocks fold and which one is cut short. Hand folds are remembered across days and visits; automatic folds never
// are. The active block, never folded for the user, is the one last unfolded by hand or the Day note once its text
// outgrows the room (`claim`); focusing or pressing a block does not change it, so nothing moves under a click. A new
// day starts with none.
export const useDrawerFolding = (date: TDateKey, isEnabled: boolean, canFold: Record<TDetailKey, boolean>) => {
  const [manualFolded, setManualFolded] = useState(readFolded);
  const [claimed, setClaimed] = useState<{date: TDateKey; key: TDetailKey} | null>(null);
  const active = claimed?.date === date ? claimed.key : null;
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

  const claim = useCallback(
    (key: TDetailKey) => setClaimed(prev => (prev?.date === date && prev.key === key ? prev : {date, key})),
    [date],
  );

  const toggle = (key: TDetailKey) => {
    const isFolded = plan.folded.includes(key);
    const next = isFolded ? manualFolded.filter(folded => folded !== key) : [...manualFolded, key];

    setManualFolded(next);
    writePreference(StorageKeys.dayDrawerFolded, next);
    // unfolding claims the room: the others fold around it
    if (isFolded) setClaimed({date, key});
  };

  return {plan, isAnimated, reportSize, setAvailable, claim, toggle};
};
