import CalendarMix from '@/components/common/CalendarMix';
import EventRow from '@/components/common/EventRow';
import {eventsNoun} from '@/services/dateUtils';
import {BOARD_FRAME_CLASS, BOARD_ITEM_CLASS} from '@/services/dayBoardRowClasses';
import {getEventPosition} from '@/services/eventUtils';

import {useBoardEvents} from '../useBoardEvents';
import BoardFreeDay from './BoardFreeDay';
import {TBoardEventsProps} from './types';

// The events board: the count heading over one framed list of event rows, numbered in stored order once there are two
// or more (a lone "1" would only repeat the heading's "1 event"; a Dimmed event stays as a disabled row), or for a
// free day its empty slot and what comes next (BoardFreeDay). The Calendar mix of the Viewed day heads the board on
// mobile, where the Week strip's Viewed day hides its own.
const BoardEvents = ({date}: TBoardEventsProps) => {
  const events = useBoardEvents(date);

  return (
    <section key={date} aria-labelledby="board-events-heading" className="animate-fade-in flex flex-col max-md:mb-4">
      <h2 id="board-events-heading" className="pb-3 text-figure font-headline">
        {events.length === 0 ? 'Free day' : `${events.length} ${eventsNoun(events.length)}`}
      </h2>
      <CalendarMix date={date} className="mb-3 md:hidden" />
      {events.length === 0 ? (
        <BoardFreeDay date={date} />
      ) : (
        <ol aria-label="Events" className={BOARD_FRAME_CLASS}>
          {events.map(({event, isDimmed}, i) => (
            <li key={event.id} className={BOARD_ITEM_CLASS}>
              <EventRow event={event} position={getEventPosition(i, events.length)} isDimmed={isDimmed} />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};

export default BoardEvents;
