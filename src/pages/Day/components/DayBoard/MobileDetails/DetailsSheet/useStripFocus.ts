import {RefObject, useCallback, useLayoutEffect, useRef} from 'react';

import {TDetailKey} from '@/pages/Day/components/DayBoard/types';

// Where focus goes in the Details sheet's strip. The strip buttons (lead, chip, jump bar tab) carry `data-opener`.
// Focus stays on the strip button of the block that opened the sheet: when the strip swaps forms (the pressed lead or
// chip is replaced by its jump bar tab, and back on close) and when the sheet closes with focus down in a block, which
// is now off screen and inert. A layout effect, so it reads the focus before the browser drops it from the inert
// blocks. Cleared on every close, so a later opening by the handle, the preview or the wheel never hands focus to a
// stale button.
// When the sheet was opened some other way (the handle, the preview) and focus then went to a jump bar tab or into a
// block, the tab it was last on (or, from a block, the lead) takes it instead, so closing by Esc, a drag or the
// handle never drops focus to the page.
export const useStripFocus = ({
  isOpen,
  isJumpBar,
  leadKey,
  stripRef,
  blocksRef,
}: {
  isOpen: boolean;
  isJumpBar: boolean;
  leadKey: TDetailKey;
  stripRef: RefObject<HTMLElement | null>;
  blocksRef: RefObject<HTMLElement | null>;
}) => {
  // the block whose strip button opened the sheet
  const openerKeyRef = useRef<TDetailKey | null>(null);
  // the strip button that last had focus while the sheet was open
  const focusedKeyRef = useRef<TDetailKey | null>(null);

  useLayoutEffect(() => {
    const active = document.activeElement;
    const isInBlocks = !isOpen && Boolean(blocksRef.current?.contains(active));
    const isFocusLost = active === document.body || isInBlocks;
    const key = openerKeyRef.current ?? focusedKeyRef.current ?? (isInBlocks ? leadKey : null);

    if (isFocusLost && key) {
      stripRef.current?.querySelector<HTMLElement>(`[data-opener="${key}"]`)?.focus({preventScroll: true});
    }
    if (!isOpen) {
      openerKeyRef.current = null;
      focusedKeyRef.current = null;
    }
  }, [isOpen, isJumpBar, leadKey, stripRef, blocksRef]);

  // the strip's onFocus: remembers the focused button while the sheet is open
  const handleStripFocus = useCallback((target: HTMLElement, isSheetOpen: boolean) => {
    const key = target.dataset.opener as TDetailKey | undefined;
    if (key && isSheetOpen) focusedKeyRef.current = key;
  }, []);

  // an opener takes focus itself (not every browser focuses a tapped button) and is remembered
  const markOpener = useCallback((key: TDetailKey, opener: HTMLElement) => {
    openerKeyRef.current = key;
    opener.focus({preventScroll: true});
  }, []);

  return {handleStripFocus, markOpener};
};
