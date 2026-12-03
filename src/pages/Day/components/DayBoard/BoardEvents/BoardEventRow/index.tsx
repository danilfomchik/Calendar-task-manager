import {useOpenEventForm} from '@/hooks/useOpenEventForm';
import {getEventColor} from '@/services/calendars';
import {BOARD_ROW_CLASS} from '@/services/dayBoardRowClasses';
import {formatEventCaption} from '@/services/eventUtils';
import {calendarBarClass, calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import BoardRowCap from '../BoardRowCap';
import BoardRowText from '../BoardRowText';
import {TBoardEventRowProps} from './types';

// One row of the events board, in the Week strip's language: a sunken cap at the left holding the event's place in
// the day (a Headline-face figure, so the last row reads back the events total; none on a one-event day) over its
// calendar's bar (a Calendar mix segment), then the title and the "Calendar · description" line. Rows are cells of one
// hairline list, not cards. Selecting a row edits the event; a Dimmed event stays as a disabled row, its bar hatched
// and its title faint. It is aria-disabled rather than disabled, so it keeps its place in the Tab order and screen
// readers hear why it does nothing ("filtered out", also in the tooltip), but pressing it never opens the form.
const BoardEventRow = ({event, position, isDimmed}: TBoardEventRowProps) => {
  const {openEdit} = useOpenEventForm();

  return (
    <button
      type="button"
      aria-disabled={isDimmed || undefined}
      title={isDimmed ? `${event.title} (filtered out)` : `Edit ${event.title}`}
      onClick={isDimmed ? undefined : () => openEdit(event)}
      style={calendarColorStyle(getEventColor(event))}
      className={cx(
        BOARD_ROW_CLASS,
        'group text-left transition-colors focus-visible:-outline-offset-2',
        isDimmed ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-surface-raised',
      )}>
      <BoardRowCap
        className={cx(
          'items-end justify-between gap-1.5 pt-2.5 transition-colors',
          !isDimmed && 'group-hover:bg-surface-raised',
        )}
        // mt-auto: keeps the bar on the cap's floor when there is no figure above it
        barClassName={cx('mt-auto', calendarBarClass(isDimmed))}>
        {position !== null && (
          <span
            className={cx(
              'text-h3 font-headline transition-colors',
              isDimmed ? 'text-text-faint' : 'text-text group-hover:text-action',
            )}>
            {position}
          </span>
        )}
      </BoardRowCap>
      <BoardRowText
        title={event.title}
        caption={formatEventCaption(event.eventCalendar, event.description)}
        titleClassName={isDimmed ? 'text-text-faint italic' : 'text-text'}
        className="pr-4"
      />
      {isDimmed && <span className="sr-only">, filtered out</span>}
    </button>
  );
};

export default BoardEventRow;
