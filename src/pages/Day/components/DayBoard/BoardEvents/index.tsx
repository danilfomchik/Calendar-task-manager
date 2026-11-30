import CalendarMix from '@/components/common/CalendarMix';
import {eventsNoun} from '@/services/dateUtils';
import {BOARD_FRAME_CLASS, BOARD_ITEM_CLASS} from '@/services/dayBoardRowClasses';

import {useBoardEvents} from '../useBoardEvents';
import BoardEventRow from './BoardEventRow';
import BoardFreeDay from './BoardFreeDay';
import {TBoardEventsProps} from './types';

// The events board: the count heading over one framed list of event rows, numbered in stored order once there are two
// or more (a lone "1" would only repeat the heading's "1 event"; a Dimmed event stays as a disabled row), or for a
// free day its empty slot and what comes next (BoardFreeDay). The Calendar mix of the Viewed day heads the board on
// mobile, where the Week strip's Viewed day hides its own.
const BoardEvents = ({date, isComingUpShown}: TBoardEventsProps) => {
  const events = useBoardEvents(date);

  return (
    <section key={date} aria-labelledby="board-events-heading" className="animate-fade-in flex flex-col max-md:mb-4">
      <div className="flex items-end justify-between gap-4 pb-3">
        <h2 id="board-events-heading" className="text-figure font-headline">
          {events.length === 0 ? 'Free day' : `${events.length} ${eventsNoun(events.length)}`}
        </h2>
      </div>
      <CalendarMix date={date} className="mb-3 md:hidden" />
      {events.length === 0 ? (
        <BoardFreeDay date={date} isComingUpShown={isComingUpShown} />
      ) : (
        <ol aria-label="Events" className={BOARD_FRAME_CLASS}>
          {events.map(({event, isDimmed}, i) => (
            <li key={event.id} className={BOARD_ITEM_CLASS}>
              <BoardEventRow event={event} position={events.length > 1 ? i + 1 : null} isDimmed={isDimmed} />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};

export default BoardEvents;
