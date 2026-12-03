import {NOTHING_COMING_UP_TEXT} from '@/pages/Day/components/DayBoard/constants';

import DrawerBlock from '../DrawerBlock';
import UpcomingDayRow from '../UpcomingDayRow';
import {useComingUp} from '../useComingUp';
import {TComingUpProps} from './types';

// Upcoming as "Coming up": the next days with events after the Viewed day, one row each (day, how soon, the
// first events with their calendar squares); every row opens that day. Ignores the Calendar filter.
const ComingUp = ({date}: TComingUpProps) => {
  const days = useComingUp(date);

  return (
    <DrawerBlock title="Coming up">
      {days.length === 0 ? (
        <p className="text-para-s text-text-muted">{NOTHING_COMING_UP_TEXT}</p>
      ) : (
        <ol className="-mx-3 -mb-3">
          {days.map(day => (
            <li key={day.date} className="border-b border-line">
              <UpcomingDayRow day={day} />
            </li>
          ))}
        </ol>
      )}
    </DrawerBlock>
  );
};

export default ComingUp;
