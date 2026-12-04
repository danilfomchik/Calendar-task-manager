import NothingPlannedAfter from '@/components/common/NothingPlannedAfter';
import DrawerBlock from '@/pages/Day/components/DayBoard/DrawerBlock';
import UpcomingDayList from '@/pages/Day/components/DayBoard/UpcomingDayList';

import {useSheetAfterThat} from '../useSheetAfterThat';
import {TAfterThatProps} from './types';

// Coming up's block in the Details sheet under a "Next" lead, which already shows the next day: After that, the days
// after it, as the free day's board and Home's free day read, ending on "Nothing planned after …" when none follow
const AfterThat = ({date}: TAfterThatProps) => {
  const {nextDate, days} = useSheetAfterThat(date);

  return (
    <DrawerBlock title="After that">
      {days.length > 0 ? (
        <UpcomingDayList days={days} />
      ) : (
        nextDate && <NothingPlannedAfter date={nextDate} className="text-text-muted" />
      )}
    </DrawerBlock>
  );
};

export default AfterThat;
