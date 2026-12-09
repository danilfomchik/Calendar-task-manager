import {useLayoutEffect, useState} from 'react';

import {useDayScroller} from '@/pages/Day/DayScrollerContext';
import {SHEET_PEEK} from '@/services/detailsSheetPeek';

import {PEEK_GROW_THRESHOLD, PEEK_OPEN_MARGIN, SHEET_TOP_GAP} from './constants';

// The Details sheet's collapsed height on phones: SHEET_PEEK, or on a short day all the room the board leaves below it,
// so the sheet meets the events board instead of leaving empty space. The sheet's layer is the page scroller plus the
// strip's band (SHEET_PEEK) under it, so the room is that height less the board's own (its container has no min height
// on phones). Re-measured whenever the scroller or the board resizes (an added event, the keyboard, a font size).
export const useGrownPeek = () => {
  const scrollerRef = useDayScroller();
  const [peek, setPeek] = useState(SHEET_PEEK);

  // the scroller is an earlier sibling of the sheet, so its ref is attached before this layout effect runs
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const board = scroller?.firstElementChild;
    if (!scroller || !(board instanceof HTMLElement)) return;

    const measure = () => {
      const layer = scroller.clientHeight + SHEET_PEEK;
      const room = Math.min(layer - board.offsetHeight, layer - SHEET_TOP_GAP - PEEK_OPEN_MARGIN);
      setPeek(room - SHEET_PEEK >= PEEK_GROW_THRESHOLD ? Math.floor(room) : SHEET_PEEK);
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    observer.observe(board);

    return () => observer.disconnect();
  }, [scrollerRef]);

  return peek;
};
