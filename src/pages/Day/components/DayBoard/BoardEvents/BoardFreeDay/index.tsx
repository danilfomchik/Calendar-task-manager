import moment from 'moment';

import NothingPlannedAfter from '@/components/common/NothingPlannedAfter';
import {useNextEvent} from '@/hooks/useNextEvent';
import BoardRowCap from '@/pages/Day/components/DayBoard/BoardEvents/BoardRowCap';
import UpcomingDayRow from '@/pages/Day/components/DayBoard/UpcomingDayRow';
import {useComingUp} from '@/pages/Day/components/DayBoard/useComingUp';
import {getTodayKey} from '@/services/dateUtils';
import {BOARD_BODY_CLASS, BOARD_FRAME_CLASS, BOARD_ITEM_CLASS, BOARD_ROW_CLASS} from '@/services/dayBoardRowClasses';
import {cx} from '@/services/utils';

import NextEventRow from './NextEventRow';
import {TBoardFreeDayProps} from './types';

const LIST_HEADING_CLASS = 'mt-6 mb-2 text-caption text-text-muted';

// The events board on a free day. Where the rows would be, one empty slot in the board's own frame: before or on today it
// points to Quick add (above from md, the bottom bar on phones) as the way to plan the day; a past day only says nothing
// was planned. Then, as Home's free day does, it leads on to what is coming: the Next event (unlimited range, ignores
// the Calendar filter) as one board row, and After that, the days with events after it, only while Coming up is off
// screen (the drawer shut, or phones, where the Details sheet leaves Coming up out on a free day), so the two never
// list the same days.
const BoardFreeDay = ({date, isComingUpShown}: TBoardFreeDayProps) => {
  const nextEvent = useNextEvent(date);
  // the hook can't be skipped, so it reads from the Viewed day when there is no Next event
  const afterThat = useComingUp(nextEvent?.date ?? date);
  const isPast = moment(date).isBefore(getTodayKey(), 'day');

  return (
    <>
      <div className={cx(BOARD_ROW_CLASS, BOARD_FRAME_CLASS)}>
        {/* the empty slot: an empty cap whose calendar bar is only dashes, as thick as a real bar so it reads at 1x */}
        <BoardRowCap
          className="justify-end"
          barClassName="bg-[repeating-linear-gradient(90deg,var(--color-text-faint)_0_4px,transparent_4px_7px)]"
        />
        <p className={cx(BOARD_BODY_CLASS, 'pr-4')}>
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
          <div className={BOARD_FRAME_CLASS}>
            <NextEventRow event={nextEvent} />
          </div>
        </section>
      )}

      {nextEvent && !isComingUpShown && afterThat.length > 0 && (
        <section aria-labelledby="board-after-heading" className="animate-fade-in">
          <h3 id="board-after-heading" className={LIST_HEADING_CLASS}>
            After that
          </h3>
          <ol className={BOARD_FRAME_CLASS}>
            {afterThat.map(day => (
              <li key={day.date} className={BOARD_ITEM_CLASS}>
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
