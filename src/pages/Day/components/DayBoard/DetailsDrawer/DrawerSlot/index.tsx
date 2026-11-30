import {useEffect, useId, useLayoutEffect, useMemo, useRef, useState} from 'react';

import {DrawerSlotContext, TDrawerSlot} from '@/pages/Day/components/DayBoard/DrawerSlotContext';

import {TDrawerSlotProps} from './types';

// One block's place in the Details drawer. It gives the block its folding state through context and measures it for
// the plan: the frame that stays when folded (`chrome`) and the body's natural height. A capped textarea (the Day note
// while it is written) counts at its full text height, so capping it does not make it look shorter than it is.
const DrawerSlot = ({
  blockKey,
  isFoldable,
  isFolded,
  isAnimated,
  cutLimit,
  reading,
  onToggle,
  onKeep,
  onMeasure,
  children,
}: TDrawerSlotProps) => {
  const bodyId = useId();
  const slotRef = useRef<HTMLDivElement>(null);
  const [foldElement, setFoldElement] = useState<HTMLElement | null>(null);
  const [contentElement, setContentElement] = useState<HTMLElement | null>(null);

  // latest callback without re-subscribing the observer
  const onMeasureRef = useRef(onMeasure);
  onMeasureRef.current = onMeasure;

  useLayoutEffect(() => {
    const slot = slotRef.current;

    if (!slot || !foldElement || !contentElement || !foldElement.isConnected) {
      onMeasureRef.current(blockKey, null);

      return;
    }

    const measure = () => {
      const block = slot.firstElementChild as HTMLElement | null;
      if (!block) return onMeasureRef.current(blockKey, null);

      const hiddenText = Array.from(contentElement.querySelectorAll('textarea')).reduce(
        (sum, field) => sum + Math.max(0, field.scrollHeight - field.clientHeight),
        0,
      );

      onMeasureRef.current(blockKey, {
        chrome: block.offsetHeight - foldElement.offsetHeight,
        body: contentElement.offsetHeight + hiddenText,
      });
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(slot);
    observer.observe(contentElement);
    // a capped textarea scrolls instead of resizing, so typing is watched directly
    contentElement.addEventListener('input', measure);

    return () => {
      observer.disconnect();
      contentElement.removeEventListener('input', measure);
    };
  }, [blockKey, foldElement, contentElement]);

  // Folding makes the body inert: focus still inside it (the user pressed elsewhere and this block folded for room)
  // moves to the block's fold button instead of being lost
  const isShownFolded = isFoldable && isFolded;
  useEffect(() => {
    const active = document.activeElement;
    if (!isShownFolded || !foldElement || !active || !foldElement.contains(active)) return;

    slotRef.current?.querySelector<HTMLElement>('[data-fold-toggle]')?.focus({preventScroll: true});
  }, [isShownFolded, foldElement]);

  // a block that renders nothing (AI off, a day out of the weather's range) leaves the plan
  useLayoutEffect(() => () => onMeasureRef.current(blockKey, null), [blockKey]);

  const value = useMemo<TDrawerSlot>(
    () => ({
      isFoldable,
      isFolded: isShownFolded,
      isAnimated,
      onToggle: () => onToggle(blockKey),
      onKeep: () => onKeep(blockKey),
      reading,
      bodyId,
      cutLimit,
      foldRef: setFoldElement,
      contentRef: setContentElement,
    }),
    [isFoldable, isShownFolded, isAnimated, onToggle, onKeep, blockKey, reading, bodyId, cutLimit],
  );

  // Focusing or pressing a block does not rearrange the drawer: the plan changing under a press would move the block
  // before the click lands, and focus with it
  return (
    <div ref={slotRef} className="min-w-0 empty:hidden">
      <DrawerSlotContext.Provider value={value}>{children}</DrawerSlotContext.Provider>
    </div>
  );
};

export default DrawerSlot;
