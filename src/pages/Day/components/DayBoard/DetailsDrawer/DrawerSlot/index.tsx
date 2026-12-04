import {useEffect, useId, useMemo, useRef} from 'react';

import {DrawerSlotContext, TDrawerSlot} from '@/pages/Day/components/DayBoard/DrawerSlotContext';

import {TDrawerSlotProps} from './types';

// One block's place in the Details drawer: it gives the block its folding state through context.
const DrawerSlot = ({blockKey, isFoldable, isFolded, isAnimated, reading, onToggle, children}: TDrawerSlotProps) => {
  const bodyId = useId();
  const slotRef = useRef<HTMLDivElement>(null);

  // Folding makes the body inert: focus still inside it moves to the block's fold button instead of being lost
  const isShownFolded = isFoldable && isFolded;
  useEffect(() => {
    const body = bodyId ? document.getElementById(bodyId) : null;
    const active = document.activeElement;
    if (!isShownFolded || !body || !active || !body.contains(active)) return;

    slotRef.current?.querySelector<HTMLElement>('[data-fold-toggle]')?.focus({preventScroll: true});
  }, [isShownFolded, bodyId]);

  const value = useMemo<TDrawerSlot>(
    () => ({
      isFoldable,
      isFolded: isShownFolded,
      isAnimated,
      onToggle: () => onToggle(blockKey),
      reading,
      bodyId,
    }),
    [isFoldable, isShownFolded, isAnimated, onToggle, blockKey, reading, bodyId],
  );

  return (
    <div ref={slotRef} data-detail={blockKey} className="min-w-0 empty:hidden">
      <DrawerSlotContext.Provider value={value}>{children}</DrawerSlotContext.Provider>
    </div>
  );
};

export default DrawerSlot;
