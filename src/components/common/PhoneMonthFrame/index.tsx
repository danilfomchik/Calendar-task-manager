import {Suspense, lazy} from 'react';

import EmptyMonthNote from '@/components/common/EmptyMonthNote';
import {cx} from '@/services/utils';

import {TPhoneMonthFrameProps} from './types';

// Month swipe is phone-only and needs `motion` (drag), so it loads on demand; until it arrives the same days render in
// a plain grid of the same class, and the slide doesn't animate on mount, so nothing visibly changes
const SwipeSlide = lazy(() => import('@/components/common/SwipeSlide'));

// The phone month grid's frame, shared by Home (below md) and the Calendars page (below lg): the six weeks slide with a
// horizontal swipe inside a frame that clips them and leaves vertical scrolling to the page, and an empty month says so
// in the gap between the third week's numerals and the fourth's (the cells have no borders, so it needs no box). The
// note sits beside the frame, since a grid role holds only rows. Its centre sits half a numeral head above the row
// boundary (8px, 2px on a short phone where the rows are near 44px); leading-none so the maths works on the glyphs.
const PhoneMonthFrame = ({
  monthKey,
  onSwipe,
  gridClassName,
  frameProps,
  className,
  children,
}: TPhoneMonthFrameProps) => (
  <div className={cx('relative flex w-full min-h-0 flex-col', className)}>
    <div {...frameProps} className={cx('w-full min-h-0 flex-1 touch-pan-y overflow-hidden', frameProps?.className)}>
      <Suspense fallback={<div className={gridClassName}>{children}</div>}>
        <SwipeSlide slideKey={monthKey} onSwipe={onSwipe} className={gridClassName}>
          {children}
        </SwipeSlide>
      </Suspense>
    </div>
    <EmptyMonthNote
      monthKey={monthKey}
      className="absolute top-1/2 left-1/2 -mt-2 -translate-x-1/2 -translate-y-1/2 leading-none whitespace-nowrap [@media(max-height:759px)]:-mt-0.5"
    />
  </div>
);

export default PhoneMonthFrame;
