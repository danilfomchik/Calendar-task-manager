import {useEffect, useRef} from 'react';

import EventRowCap from '@/components/common/EventRowCap';
import EventRowText from '@/components/common/EventRowText';
import {useCalendarLookup} from '@/hooks/useCalendarLookup';
import {useOpenEventForm} from '@/hooks/useOpenEventForm';
import {usePrefersReducedMotion} from '@/hooks/usePrefersReducedMotion';
import {EVENT_ROW_CAP_STACK_CLASS, EVENT_ROW_CLASS, EVENT_ROW_CONTROL_CLASS} from '@/services/eventRowClasses';
import {formatEventCaption} from '@/services/eventUtils';
import {calendarBarClass, calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import {TEventRowProps, TEventRowSurface} from './types';

// a hovered row (and its cap) lifts one step above the surface it sits on. On the raised surface (the Bottom sheet)
// the cap is not sunken at rest (REST_CAP_CLASS): it is as transparent as the row, so the number sits on the sheet.
const HOVER_CLASS: Record<TEventRowSurface, {row: string; cap: string}> = {
  base: {row: 'hover:bg-surface-raised', cap: 'group-hover:bg-surface-raised'},
  raised: {row: 'hover:bg-surface-overlay', cap: 'group-hover:bg-surface-overlay'},
};

const REST_CAP_CLASS: Record<TEventRowSurface, string | undefined> = {base: undefined, raised: 'bg-transparent'};

// One event row, the same in the Agenda panel, the Bottom sheet and the Day board, in the Week strip's language: a
// sunken cap at the left holding the event's place in the day (a Headline-face figure, so the last row reads back the
// events total; none on a one-event day) over its calendar's bar (a Calendar mix segment), then the title and the
// "Calendar · description" line. Rows are cells of one hairline list (the caller's frame), not cards. Selecting a row
// edits the event; a Dimmed event stays as a disabled row, its bar hatched and its title faint. It is aria-disabled
// rather than disabled, so it keeps its place in the Tab order and screen readers hear why it does nothing ("filtered
// out", also in the tooltip), but pressing it never opens the form. When the event's chip in the Month grid was clicked
// ("Show in agenda") the row is highlighted: scrolled into view and framed in green, so the click visibly lands here;
// it fades back once the highlight clears (cleared at once, and scrolled without smoothing, under reduced motion).
const EventRow = ({event, position, isDimmed, isHighlighted = false, surface = 'base'}: TEventRowProps) => {
  const {openEdit} = useOpenEventForm();
  const {colorOf, nameOf} = useCalendarLookup();
  const reduceMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isHighlighted) return;

    ref.current?.scrollIntoView({block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth'});
  }, [isHighlighted, reduceMotion]);

  return (
    <button
      ref={ref}
      type="button"
      aria-disabled={isDimmed || undefined}
      title={isDimmed ? `${event.title} (filtered out)` : `Edit ${event.title}`}
      onClick={isDimmed ? undefined : () => openEdit(event)}
      style={calendarColorStyle(colorOf(event))}
      className={cx(
        EVENT_ROW_CLASS,
        EVENT_ROW_CONTROL_CLASS,
        'relative text-left',
        isDimmed ? 'cursor-not-allowed' : cx('cursor-pointer', HOVER_CLASS[surface].row),
      )}>
      {/* the highlight: a green frame and a faint green wash that light at once and fade out slowly, so the eye finds
          the row after the click; laid over the row's hairlines so hover stays quick */}
      <span
        aria-hidden
        className={cx(
          'pointer-events-none absolute -inset-px border border-action bg-action/8 transition-opacity ease-out',
          isHighlighted ? 'opacity-100 duration-0' : 'opacity-0 duration-700 motion-reduce:duration-0',
        )}
      />
      <EventRowCap
        className={cx(
          EVENT_ROW_CAP_STACK_CLASS,
          'gap-1.5 pt-2.5',
          REST_CAP_CLASS[surface],
          !isDimmed && HOVER_CLASS[surface].cap,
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
      </EventRowCap>
      <EventRowText
        title={event.title}
        caption={formatEventCaption(nameOf(event), event.description)}
        titleClassName={isDimmed ? 'text-text-faint italic' : 'text-text'}
        className="pr-4"
      />
      {isDimmed && <span className="sr-only">, filtered out</span>}
    </button>
  );
};

export default EventRow;
