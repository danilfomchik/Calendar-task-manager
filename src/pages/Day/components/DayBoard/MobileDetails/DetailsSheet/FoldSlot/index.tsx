import {useId, useMemo} from 'react';

import {DrawerSlotContext, TDrawerSlot} from '@/pages/Day/components/DayBoard/DrawerSlotContext';

import {TFoldSlotProps} from './types';

const noop = () => {};

// Gives a sheet block the lg drawer's folding through DrawerSlotContext, so its own header is the fold button (chevron,
// name, a one-line reading while folded) and it folds and unfolds in place. Nothing is measured or cut: the sheet
// scrolls.
const FoldSlot = ({isFolded, onToggle, onKeep, reading, children}: TFoldSlotProps) => {
  const bodyId = useId();
  const slot = useMemo<TDrawerSlot>(
    () => ({
      isFoldable: true,
      isFolded,
      isAnimated: true,
      onToggle,
      onKeep,
      reading,
      bodyId,
      cutLimit: null,
      foldRef: noop,
      contentRef: noop,
    }),
    [isFolded, onToggle, onKeep, reading, bodyId],
  );

  return <DrawerSlotContext.Provider value={slot}>{children}</DrawerSlotContext.Provider>;
};

export default FoldSlot;
