import moment from 'moment';
import {useParams} from 'react-router';

import {useDocumentTitle} from '@/hooks/useDocumentTitle';
import {DAY_LONG_FORMAT, formatDate} from '@/services/dateUtils';

import DayBoard from './components/DayBoard';
import Masthead from './components/Masthead';

const DayPage = () => {
  const {date} = useParams<{date: string}>();
  const viewedDate = date ?? '';
  useDocumentTitle(formatDate(moment(viewedDate), `${DAY_LONG_FORMAT} YYYY`));

  return (
    <div className="flex h-full flex-col">
      <Masthead date={viewedDate} />

      {/* One scroller for the page body, so its scrollbar sits at the window edge. Where scrollbars take layout space
          its gutter is always reserved, so the board's edge stays put between a long day and a short one. The Details
          drawer sizes itself from it (data-day-scroller) */}
      <div data-day-scroller className="min-h-0 flex-1 overflow-auto pointer-fine:scrollbar-gutter-stable">
        <DayBoard date={viewedDate} />
      </div>
    </div>
  );
};

export default DayPage;
