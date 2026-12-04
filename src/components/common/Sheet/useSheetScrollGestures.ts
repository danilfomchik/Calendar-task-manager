import {PointerEvent, WheelEvent, useCallback, useEffect, useRef, useState} from 'react';

import {cx} from '@/services/utils';

import {SHEET_WHEEL_DELTA, SHEET_WHEEL_GESTURE_GAP_MS, SHEET_WHEEL_LOCKOUT_MS} from './constants';
import {TUseSheetScrollGesturesArgs} from './types';

// True when something between `target` and `root` (root excluded) is scrolled down from its top, so it can still
// scroll up itself and keeps an upward gesture (an expanded Day note)
const canScrollUpWithin = (target: EventTarget | null, root: HTMLElement) => {
  for (let el = target instanceof HTMLElement ? target : null; el && el !== root; el = el.parentElement) {
    if (el.scrollTop > 0 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
  }

  return false;
};

// Scroll gestures that open and collapse a Sheet whose content is a list. Collapsed, a wheel scroll down opens it
// (`openOnWheel`, for the preview). Open, an upward scroll from the top of the list collapses it: a wheel / trackpad
// gesture that started at the top (the scroll that merely reached the top stops there), and a touch drag down that
// starts at the top, which hands over to the sheet's own drag so it follows the finger and settles as any drag does.
// Anything inside the list that can still scroll up itself keeps the gesture. For a moment after the sheet settles the
// wheel is ignored both ways. Spread `scrollerProps(startDrag)` on the scroller and add its `className`.
export const useSheetScrollGestures = ({isOpen, open, close}: TUseSheetScrollGesturesArgs) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [isAtTop, setIsAtTop] = useState(true);
  const lockedUntilRef = useRef(0);
  const lastWheelRef = useRef(0);
  const gestureStartedAtTopRef = useRef(false);

  const syncIsAtTop = useCallback(() => setIsAtTop((scrollerRef.current?.scrollTop ?? 0) <= 0), []);

  const isFirstRunRef = useRef(true);

  useEffect(() => {
    syncIsAtTop();
    // mounting is no settle: the first wheel on a fresh page must still count
    if (isFirstRunRef.current) {
      isFirstRunRef.current = false;
      return;
    }

    lockedUntilRef.current = performance.now() + SHEET_WHEEL_LOCKOUT_MS;
    gestureStartedAtTopRef.current = false;
  }, [isOpen, syncIsAtTop]);

  const openOnWheel = (e: WheelEvent) => {
    if (performance.now() < lockedUntilRef.current) return;
    if (e.deltaY > SHEET_WHEEL_DELTA) open();
  };

  const onOpenWheel = (e: WheelEvent) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const now = performance.now();
    if (now - lastWheelRef.current > SHEET_WHEEL_GESTURE_GAP_MS)
      gestureStartedAtTopRef.current = scroller.scrollTop <= 0;
    lastWheelRef.current = now;

    if (now < lockedUntilRef.current || !gestureStartedAtTopRef.current) return;
    if (e.deltaY < -SHEET_WHEEL_DELTA && scroller.scrollTop <= 0 && !canScrollUpWithin(e.target, scroller)) close();
  };

  const scrollerProps = (startDrag: (e: PointerEvent) => void) => {
    if (!isOpen) return {ref: scrollerRef, onScroll: syncIsAtTop, className: ''};

    return {
      ref: scrollerRef,
      onScroll: syncIsAtTop,
      onWheel: onOpenWheel,
      onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
        e.stopPropagation();

        const scroller = scrollerRef.current;
        if (e.pointerType !== 'touch' || !scroller || scroller.scrollTop > 0 || canScrollUpWithin(e.target, scroller))
          return;

        startDrag(e);
      },
      // at the top the browser may only pan up (scroll the list); a drag down comes to the sheet instead
      className: cx('overscroll-contain', isAtTop ? 'touch-pan-up' : 'touch-pan-y'),
    };
  };

  return {scrollerRef, openOnWheel, scrollerProps};
};
