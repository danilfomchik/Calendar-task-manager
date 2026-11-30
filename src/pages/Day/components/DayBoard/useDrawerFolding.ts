import {useCallback, useEffect, useMemo, useState} from 'react';

import {TDateKey} from '@/services/dateUtils';
import {readPreference, writePreference} from '@/services/storage';
import {StorageKeys} from '@/types/types';

import {DETAIL_ORDER} from './constants';
import {EMPTY_PLAN, TBlockSize, TFoldPlanInput, planFolds} from './drawerFolds';
import {TDetailKey} from './types';

type TDrawerFoldingOptions = Pick<TFoldPlanInput, 'canFold' | 'quietKeys'> & {
  // folding runs only where the drawer exists (lg and up)
  isEnabled: boolean;
};

const readFolded = (): TDetailKey[] => {
  const stored = readPreference(StorageKeys.dayDrawerFolded, []);

  return Array.isArray(stored) ? DETAIL_ORDER.filter(key => stored.includes(key)) : [];
};

type TKeptByDay = {date: TDateKey; keys: TDetailKey[]};

// the kept blocks for `date`: a record from another day keeps none
const keptOn = (keptByDay: TKeptByDay, date: TDateKey) => (keptByDay.date === date ? keptByDay.keys : []);

const isSameSize = (a?: TBlockSize | null, b?: TBlockSize | null) =>
  a === b || (!!a && !!b && a.chrome === b.chrome && a.body === b.body);

// The Details drawer's smart folding (lg and up). Blocks report their sizes and the drawer its room; the plan says
// which blocks fold and which one is cut short. Hand folds are remembered across days and visits; automatic folds never
// are. The kept blocks, never folded for the user, are the ones they unfolded by hand on this day and the ones they used
// (`keep`: Weather's Change, AI insight's Retry, a Day note whose text outgrows the room), so opening or using a second
// block never folds the first. Focusing or pressing a block does not keep it on its own, so nothing moves under a
// click. A new day starts with none.
export const useDrawerFolding = (date: TDateKey, {isEnabled, canFold, quietKeys}: TDrawerFoldingOptions) => {
  const [manualFolded, setManualFolded] = useState(readFolded);
  const [keptByDay, setKeptByDay] = useState<TKeptByDay>({date, keys: []});
  const kept = useMemo(() => keptOn(keptByDay, date), [keptByDay, date]);
  const [sizes, setSizes] = useState<Partial<Record<TDetailKey, TBlockSize>>>({});
  const [available, setAvailable] = useState<number | null>(null);
  const [isAnimated, setIsAnimated] = useState(false);

  const plan = useMemo(
    () =>
      isEnabled && available !== null
        ? planFolds({sizes, canFold, available, manualFolded, quietKeys, kept})
        : EMPTY_PLAN,
    [isEnabled, available, sizes, canFold, manualFolded, quietKeys, kept],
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

  // keeps a block for this day, as the most recent (moved to the end)
  const keep = useCallback(
    (key: TDetailKey) =>
      setKeptByDay(prev => {
        const keys = keptOn(prev, date);
        if (prev.date === date && keys[keys.length - 1] === key) return prev;

        return {date, keys: [...keys.filter(kept => kept !== key), key]};
      }),
    [date],
  );

  // lets a kept block go: it may fold for the user again
  const release = useCallback(
    (key: TDetailKey) => setKeptByDay(prev => ({date, keys: keptOn(prev, date).filter(kept => kept !== key)})),
    [date],
  );

  const setFolded = (next: TDetailKey[]) => {
    setManualFolded(next);
    writePreference(StorageKeys.dayDrawerFolded, next);
  };

  // Unfolding keeps the block open while the others make room; folding it by hand lets it go. A quiet block folded
  // again just falls back to its quiet fold: that is not a hand fold, so it is not remembered for other days and does
  // not stop the other blocks folding
  const toggle = (key: TDetailKey) => {
    if (plan.folded.includes(key)) {
      if (manualFolded.includes(key)) setFolded(manualFolded.filter(folded => folded !== key));
      keep(key);

      return;
    }

    if (!quietKeys.includes(key)) setFolded([...manualFolded, key]);
    release(key);
  };

  return {plan, isAnimated, reportSize, setAvailable, keep, toggle};
};
