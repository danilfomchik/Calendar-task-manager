import moment from 'moment';
import {useRef} from 'react';
import {useParams} from 'react-router';

import {useDocumentTitle} from '@/hooks/useDocumentTitle';
import {useMediaQuery} from '@/hooks/useMediaQuery';
import {DAY_LONG_FORMAT, formatDate} from '@/services/dateUtils';

import {DayScrollerContext} from './DayScrollerContext';
import DayBoard from './components/DayBoard';
import BoardQuickAdd from './components/DayBoard/BoardQuickAdd';
import MobileDetails from './components/DayBoard/MobileDetails';
import Masthead from './components/Masthead';

const DayPage = () => {
  const {date} = useParams<{date: string}>();
  const viewedDate = date ?? '';
  useDocumentTitle(formatDate(moment(viewedDate), `${DAY_LONG_FORMAT} YYYY`));

  // On phones Quick add and the Details sheet are the page's foot, outside the scroller, so only the board scrolls
  const isPhone = useMediaQuery({size: 'sm', direction: 'to'});
  const scrollerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex h-full flex-col">
      <Masthead date={viewedDate} />

      <DayScrollerContext.Provider value={scrollerRef}>
        {/* The area under the Masthead: the board's scroller and, on phones, the Details sheet's layer over it, whose
            collapsed strip has its own band below the scroller (MobileDetails) */}
        <div className="relative flex min-h-0 flex-1 flex-col">
          {/* One scroller for the page body, so its scrollbar sits at the window edge. Where scrollbars take layout
              space its gutter is always reserved, so the board's edge stays put between a long day and a short one.
              The Details drawer sizes itself from it (data-day-scroller) */}
          <div
            ref={scrollerRef}
            data-day-scroller
            className="min-h-0 flex-1 overflow-auto pointer-fine:scrollbar-gutter-stable">
            <DayBoard date={viewedDate} isPhone={isPhone} />
          </div>
          {isPhone && <MobileDetails date={viewedDate} />}
        </div>

        {isPhone && <BoardQuickAdd key={viewedDate} date={viewedDate} />}
      </DayScrollerContext.Provider>
    </div>
  );
};

export default DayPage;
