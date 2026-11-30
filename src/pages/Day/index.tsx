import moment from 'moment';
import {useCallback, useRef} from 'react';
import {useParams} from 'react-router';

import {useDocumentTitle} from '@/hooks/useDocumentTitle';
import {useMeasure} from '@/hooks/useMeasure';
import {DAY_LONG_FORMAT, formatDate} from '@/services/dateUtils';

import {DayScrollerContext} from './DayScrollerContext';
import DayBoard from './components/DayBoard';
import Masthead from './components/Masthead';

const DayPage = () => {
  const {date} = useParams<{date: string}>();
  const viewedDate = date ?? '';
  useDocumentTitle(formatDate(moment(viewedDate), `${DAY_LONG_FORMAT} YYYY`));

  // For the fixed phone Details sheet: the scrollbar's width, so it stops at the gutter as Quick add (inside the
  // scroller) does instead of covering the scrollbar, and the scroller's top, so it starts right under the Masthead.
  // A taller Masthead shrinks the scroller, so the resize that re-measures also catches a moved top.
  const scrollerRef = useRef<HTMLDivElement>(null);
  const exposeScrollerGeometry = useCallback((scroller: HTMLDivElement) => {
    scroller.style.setProperty('--day-scrollbar-width', `${scroller.offsetWidth - scroller.clientWidth}px`);
    scroller.style.setProperty('--day-scroller-top', `${scroller.getBoundingClientRect().top}px`);
  }, []);
  useMeasure(scrollerRef, exposeScrollerGeometry);

  return (
    <div className="flex h-full flex-col">
      <Masthead date={viewedDate} />

      {/* One scroller for the page body, so its scrollbar sits at the window edge. Where scrollbars take layout space
          its gutter is always reserved, so the board's edge stays put between a long day and a short one. The Details
          drawer sizes itself from it (data-day-scroller). On phones it doesn't rubber-band: the bounce would carry the
          sticky Quick add bar (inside it) away from the fixed Details sheet that peeks above it */}
      <div
        ref={scrollerRef}
        data-day-scroller
        className="min-h-0 flex-1 overflow-auto pointer-fine:scrollbar-gutter-stable max-md:overscroll-y-none">
        <DayScrollerContext.Provider value={scrollerRef}>
          <DayBoard date={viewedDate} />
        </DayScrollerContext.Provider>
      </div>
    </div>
  );
};

export default DayPage;
