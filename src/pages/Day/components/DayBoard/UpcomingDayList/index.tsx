import UpcomingDayRow from '../UpcomingDayRow';
import {TUpcomingDayListProps} from './types';

// Upcoming days as a drawer block's list, one row each, flush with the block's frame (Coming up, After that)
const UpcomingDayList = ({days}: TUpcomingDayListProps) => (
  <ol className="-mx-3 -mb-3">
    {days.map(day => (
      <li key={day.date} className="border-b border-line">
        <UpcomingDayRow day={day} />
      </li>
    ))}
  </ol>
);

export default UpcomingDayList;
