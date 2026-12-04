import {MouseEvent, PointerEvent, WheelEvent} from 'react';

import {WHEEL_OPEN_DELTA} from './constants';

type TArgs = {
  isOpen: boolean;
  open: () => void;
  startDrag: (e: PointerEvent) => void;
  guardClick: (handler: () => void) => () => void;
};

// Props for the event list (a plain function, not a hook: the Sheet's render prop is not a component) while the Bottom sheet is collapsed, when the list is a preview: a wheel or trackpad scroll
// down opens the sheet, and a drag on it moves the sheet with the finger. Taps still reach the rows; the click that
// ends a drag does not. Open, it scrolls as a list and none of this applies.
export const getCollapsedListGestures = ({isOpen, open, startDrag, guardClick}: TArgs) => {
  if (isOpen) return {};

  return {
    onWheel: (e: WheelEvent) => {
      if (e.deltaY > WHEEL_OPEN_DELTA) open();
    },
    onPointerDown: (e: PointerEvent) => {
      // a mouse drag from here would otherwise select the page's text as it goes
      if (e.pointerType === 'mouse') e.preventDefault();
      startDrag(e);
    },
    onClickCapture: (e: MouseEvent) => {
      let isTap = false;
      guardClick(() => {
        isTap = true;
      })();
      if (!isTap) e.stopPropagation();
    },
  };
};
