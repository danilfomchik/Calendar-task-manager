import CalendarMix from '@/components/common/CalendarMix';
import {useOpenEventForm} from '@/hooks/useOpenEventForm';
import AgendaEvent from '@/pages/Main/components/AgendaPanel/AgendaEvent';
import {eventsNoun} from '@/services/dateUtils';

import {useBoardEvents} from '../useBoardEvents';
import {TBoardEventsProps} from './types';

// The events board: the count heading over the same event rows as Home's Agenda panel (a Dimmed event stays as a
// disabled row), or for a free day a hairline and one plain line. The Calendar mix of the Viewed day heads the board on
// mobile, where the Week strip's Viewed day hides its own.
const BoardEvents = ({date}: TBoardEventsProps) => {
  const events = useBoardEvents(date);
  const {openCreate} = useOpenEventForm();

  return (
    <section key={date} aria-labelledby="board-events-heading" className="animate-fade-in flex flex-col max-md:mb-4">
      <div className="flex items-end justify-between gap-4 pb-3">
        <h2 id="board-events-heading" className="text-figure font-headline">
          {events.length === 0 ? 'Free day' : `${events.length} ${eventsNoun(events.length)}`}
        </h2>
      </div>
      <CalendarMix date={date} className="mb-3 md:hidden" />
      {events.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-b border-line px-1 py-4 md:px-2">
          <p className="text-para-m text-text-muted">Nothing is planned yet.</p>
          <button
            type="button"
            onClick={() => openCreate(date)}
            className="h-11 cursor-pointer text-para-s text-action underline underline-offset-4 transition-colors hover:text-text md:h-9">
            Add the first event
          </button>
        </div>
      ) : (
        <ul aria-label="Events" className="flex flex-col gap-1.5">
          {events.map(({event, isDimmed}) => (
            <li key={event.id}>
              <AgendaEvent event={event} isDisabled={isDimmed} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default BoardEvents;
