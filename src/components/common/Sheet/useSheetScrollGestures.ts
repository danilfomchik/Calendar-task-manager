import {MouseEvent, PointerEvent, WheelEvent, useCallback, useEffect, useRef, useState} from 'react';

import {cx} from '@/services/utils';

import {SHEET_WHEEL_DELTA, SHEET_WHEEL_GESTURE_GAP_MS, SHEET_WHEEL_LOCKOUT_MS} from './constants';
import {TListGestureArgs, TUseSheetScrollGesturesArgs} from './types';

// True when something between `target` and `root` (root excluded) is scrolled down from its top, so it can still
// scroll up itself and keeps an upward gesture (an expanded Day note)
const canScrollUpWithin = (target: EventTarget | null, root: HTMLElement) => {
  for (let el = target instanceof HTMLElement ? target : null; el && el !== root; el = el.parentElement) {
    if (el.scrollTop > 0 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
  }

  return false;
};

// Scroll gestures of a Sheet whose content is a list, all in one place. Collapsed, the list is a preview: a wheel
// scroll down opens the sheet, a drag on it moves the sheet with the finger, taps still reach the rows and the click
// that ends a drag does not. Open, an upward scroll from the top of the list collapses it: a wheel / trackpad gesture
// that started at the top with nothing inside able to scroll up (the scroll that merely reached the top stops there),
// and a touch drag down that starts at the top, which hands over to the sheet's own drag so it follows the finger and
// settles as any drag does. For a moment after the sheet settles the wheel is ignored both ways, and for as long as
// the same gesture's tail keeps arriving. Spread `getListGestureProps(...)` on the scroller and add its `className`.
export const useSheetScrollGestures = ({isOpen, setOpen}: TUseSheetScrollGesturesArgs) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [isAtTop, setIsAtTop] = useState(true);
  // the wheel gesture in flight: when the last event came, whether it began at the top with nothing inside able to
  // scroll up, and until when the wheel is deaf
  const wheelRef = useRef({lastAt: 0, startedAtTop: false, lockedUntil: 0});
  const wasOpenRef = useRef(isOpen);

  const syncIsAtTop = useCallback(() => setIsAtTop((scrollerRef.current?.scrollTop ?? 0) <= 0), []);

  useEffect(() => {
    syncIsAtTop();
    // only a real open / close is a settle: mounting is none, so the first wheel on a fresh page still counts
    if (wasOpenRef.current === isOpen) return;

    wasOpenRef.current = isOpen;
    wheelRef.current.lockedUntil = performance.now() + SHEET_WHEEL_LOCKOUT_MS;
    wheelRef.current.startedAtTop = false;
  }, [isOpen, syncIsAtTop]);

  // Notes a wheel event and says whether it must be ignored: the wheel is deaf after a settle, and an event that
  // lands while it is deaf (a trackpad's inertia tail) keeps it deaf until the tail has gone quiet
  const isWheelDeaf = (now: number, scroller: HTMLElement | null, target: EventTarget | null) => {
    const wheel = wheelRef.current;

    if (now - wheel.lastAt > SHEET_WHEEL_GESTURE_GAP_MS)
      wheel.startedAtTop = !!scroller && scroller.scrollTop <= 0 && !canScrollUpWithin(target, scroller);
    wheel.lastAt = now;

    if (now >= wheel.lockedUntil) return false;

    wheel.lockedUntil = Math.max(wheel.lockedUntil, now + SHEET_WHEEL_GESTURE_GAP_MS);
    return true;
  };

  // arms the deaf window at once, so the rest of the gesture that opened / closed the sheet cannot slip through before
  // the effect above runs
  const settle = (nextIsOpen: boolean) => {
    wheelRef.current.lockedUntil = performance.now() + SHEET_WHEEL_LOCKOUT_MS;
    setOpen(nextIsOpen);
  };

  const onCollapsedWheel = (e: WheelEvent) => {
    if (isWheelDeaf(performance.now(), scrollerRef.current, e.target)) return;
    if (e.deltaY > SHEET_WHEEL_DELTA) settle(true);
  };

  const onOpenWheel = (e: WheelEvent) => {
    const scroller = scrollerRef.current;
    if (!scroller || isWheelDeaf(performance.now(), scroller, e.target)) return;

    if (wheelRef.current.startedAtTop && e.deltaY < -SHEET_WHEEL_DELTA && scroller.scrollTop <= 0) settle(false);
  };

  const getListGestureProps = ({startDrag, guardClick}: TListGestureArgs) => {
    if (!isOpen) {
      return {
        ref: scrollerRef,
        onScroll: syncIsAtTop,
        onWheel: onCollapsedWheel,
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
        className: '',
      };
    }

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

  return {scrollerRef, onCollapsedWheel, getListGestureProps};
};
