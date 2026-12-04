import CalendarMix from '@/components/common/CalendarMix';
import EventRowList from '@/components/common/EventRowList';
import {useEventsList} from '@/hooks/useEventsList';
import {eventsNoun} from '@/services/dateUtils';

import BoardFreeDay from './BoardFreeDay';
import {TBoardEventsProps} from './types';

// The events board: the count heading over one framed list of event rows (EventRowList, a Dimmed event staying as a
// disabled row), or for a free day its empty slot and what comes next (BoardFreeDay). The Calendar mix of the Viewed
// day heads the board on mobile, where the Week strip's Viewed day hides its own.
const BoardEvents = ({date}: TBoardEventsProps) => {
  const events = useEventsList(date) ?? [];

  return (
    <section key={date} aria-labelledby="board-events-heading" className="animate-fade-in flex flex-col max-md:mb-4">
      <h2 id="board-events-heading" className="pb-3 text-figure font-headline">
        {events.length === 0 ? 'Free day' : `${events.length} ${eventsNoun(events.length)}`}
      </h2>
      <CalendarMix date={date} className="mb-3 md:hidden" />
      {events.length === 0 ? <BoardFreeDay date={date} /> : <EventRowList events={events} />}
    </section>
  );
};

export default BoardEvents;
