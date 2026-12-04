import moment from 'moment';

import EventRowCap from '@/components/common/EventRow/EventRowCap';
import NothingPlannedAfter from '@/components/common/NothingPlannedAfter';
import {useEventsList} from '@/hooks/useEventsList';
import {useNextEvent} from '@/hooks/useNextEvent';
import UpcomingDayRow from '@/pages/Day/components/DayBoard/UpcomingDayRow';
import {useComingUp} from '@/pages/Day/components/DayBoard/useComingUp';
import {getTodayKey} from '@/services/dateUtils';
import {
  EVENT_ROW_BODY_CLASS,
  EVENT_ROW_CLASS,
  EVENT_ROW_FRAME_CLASS,
  EVENT_ROW_ITEM_CLASS,
} from '@/services/eventRowClasses';
import {cx} from '@/services/utils';

import NextEventRow from './NextEventRow';
import {TBoardFreeDayProps} from './types';

const LIST_HEADING_CLASS = 'mt-6 mb-2 text-caption text-text-muted';

// The events board on a free day. Where the rows would be, one empty slot in the board's own frame: before or on today it
// points to Quick add (above from md, the bottom bar on phones) as the way to plan the day; a past day only says nothing
// was planned. Then, as Home's free day does, it leads on to what is coming: the Next event (unlimited range, ignores
// the Calendar filter) as one board row, with "+N more" for the rest of its day, and After that, the days with events
// after it. This is the free day's only list of what is coming: the Details drawer and sheet leave Coming up out on a
// free day, so no day is listed twice.
const BoardFreeDay = ({date}: TBoardFreeDayProps) => {
  const nextEvent = useNextEvent(date);
  // the Next event's day's other events, as Coming up's "+N more" counted them
  // (the hook can't be skipped, so it reads the Viewed day when there is no Next event, and the count goes unused)
  const nextDayCount = useEventsList(nextEvent?.date ?? date)?.filter(Boolean).length ?? 0;
  // the hook can't be skipped, so it reads from the Viewed day when there is no Next event
  const afterThat = useComingUp(nextEvent?.date ?? date);
  const isPast = moment(date).isBefore(getTodayKey(), 'day');

  return (
    <>
      <div className={cx(EVENT_ROW_CLASS, EVENT_ROW_FRAME_CLASS)}>
        {/* the empty slot: an empty cap whose calendar bar is only dashes, as thick as a real bar so it reads at 1x.
            Drawn as a gradient, not border-dashed: a 3px dashed border leaves the dash length to the browser (coarse,
            cut mid-dash at the cap's edge), while 4px on / 3px off ends cleanly in both cap widths (28 and 40px) */}
        <EventRowCap
          className="justify-end"
          barClassName="bg-[repeating-linear-gradient(90deg,var(--color-text-faint)_0_4px,transparent_4px_7px)]"
        />
        <p className={cx(EVENT_ROW_BODY_CLASS, 'pr-4')}>
          {isPast ? (
            <span className="text-h5 text-text-muted">Nothing was planned.</span>
          ) : (
            <>
              <span className="text-h5 text-text-muted">Nothing planned yet.</span>
              <span className="text-caption text-pretty text-text-muted">
                Type a title in Quick add <span className="max-md:hidden">above</span>
                <span className="md:hidden">below</span> and press Enter.
              </span>
            </>
          )}
        </p>
      </div>

      {/* as Home's free day says it, so the board ends on a statement rather than open space */}
      {!nextEvent && <NothingPlannedAfter date={date} className="mt-4 text-text-muted" />}

      {nextEvent && (
        <section aria-labelledby="board-next-heading">
          <h3 id="board-next-heading" className={LIST_HEADING_CLASS}>
            Next event
          </h3>
          <div className={EVENT_ROW_FRAME_CLASS}>
            <NextEventRow event={nextEvent} moreCount={Math.max(0, nextDayCount - 1)} viewedDate={date} />
          </div>
        </section>
      )}

      {nextEvent && afterThat.length > 0 && (
        <section aria-labelledby="board-after-heading">
          <h3 id="board-after-heading" className={LIST_HEADING_CLASS}>
            After that
          </h3>
          <ol className={EVENT_ROW_FRAME_CLASS}>
            {afterThat.map(day => (
              <li key={day.date} className={EVENT_ROW_ITEM_CLASS}>
                <UpcomingDayRow day={day} />
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
};

export default BoardFreeDay;
