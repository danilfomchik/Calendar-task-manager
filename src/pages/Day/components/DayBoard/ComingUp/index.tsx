import {NOTHING_COMING_UP_TEXT} from '@/pages/Day/components/DayBoard/constants';

import DrawerBlock from '../DrawerBlock';
import UpcomingDayList from '../UpcomingDayList';
import {useComingUp} from '../useComingUp';
import {TComingUpProps} from './types';

// Upcoming as "Coming up": the next days with events after the Viewed day, one row each (day, how soon, the
// first events with their calendar squares); every row opens that day. Ignores the Calendar filter.
const ComingUp = ({date}: TComingUpProps) => {
  const days = useComingUp(date);

  return (
    <DrawerBlock title="Coming up">
      {days.length > 0 ? (
        <UpcomingDayList days={days} />
      ) : (
        <p className="text-para-s text-text-muted">{NOTHING_COMING_UP_TEXT}</p>
      )}
    </DrawerBlock>
  );
};

export default ComingUp;
