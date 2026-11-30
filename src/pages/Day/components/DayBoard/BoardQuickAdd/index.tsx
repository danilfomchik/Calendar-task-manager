import {useCallback, useRef} from 'react';

import EnterIcon from '@/components/ui/icons/EnterIcon';
import {useMatchMedia} from '@/hooks/useMatchMedia';
import {useMeasure} from '@/hooks/useMeasure';
import {getCalendarColor} from '@/services/calendars';
import {calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import {useBoardQuickAdd} from '../useBoardQuickAdd';
import CalendarSelect from './CalendarSelect';
import {TBoardQuickAddProps} from './types';

// Quick add as the board's command line: a prompt, a title, a calendar to pick and Enter. Enter or the trailing
// button adds the event to the Viewed day (an empty one nudges the field). A screen-reader-only status line speaks both
// outcomes: the nudge, or which calendar the event went to (the board itself is the visual confirmation). The calendar
// picker is the custom CalendarSelect (a listbox popover) at every width; its square carries the calendar's own colour.
// On phones the line is the thumb-zone bar: sticky to the bottom of the page scroller (so it rides above the keyboard,
// which resizes the layout), and the last thing in the column so it never covers content. From md it leads the events
// board as a bordered command line.
const BoardQuickAdd = ({date}: TBoardQuickAddProps) => {
  const {inputRef, calendarsList, calendar, title, isEmptyNudge, added, handleSubmit, changeTitle, pickCalendar} =
    useBoardQuickAdd(date);

  // under 360px the calendar name no longer fits beside a readable title, so the placeholder drops it
  const isNarrow = useMatchMedia('(max-width: 359px)');

  // the bar's height, on the page scroller, for the phone Details sheet that stops right above it. Found through the
  // DOM, not the scroller context: on mount this layout effect runs before the scroller's ref is attached
  const barRef = useRef<HTMLDivElement>(null);
  const exposeHeight = useCallback((bar: HTMLDivElement) => {
    bar
      .closest<HTMLElement>('[data-day-scroller]')
      ?.style.setProperty('--day-quick-add-height', `${bar.getBoundingClientRect().height}px`);
  }, []);
  useMeasure(barRef, exposeHeight);

  return (
    <div
      ref={barRef}
      className="max-md:sticky max-md:bottom-0 max-md:mt-auto max-md:z-20 max-md:order-last max-md:-mx-3 max-md:border-t max-md:border-line max-md:bg-surface-raised max-md:px-3 max-md:pt-2 max-md:pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <form
        aria-label="Quick add"
        onSubmit={handleSubmit}
        style={calendarColorStyle(getCalendarColor(calendar))}
        className={cx(
          'grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-3 border border-field-line bg-surface-sunken pl-3 md:flex transition-colors motion-reduce:transition-none',
          'border-(--calendar-color)! has-[input:focus]:shadow-[0_0_0_1px_var(--calendar-color)]',
          isEmptyNudge && 'border-danger! shadow-[0_0_0_1px_var(--color-danger)]!',
        )}>
        <span aria-hidden className="size-2.5 bg-(--calendar-color)" />
        <input
          ref={inputRef}
          value={title}
          onChange={e => changeTitle(e.target.value)}
          aria-label={`Event title, adds to ${calendar}`}
          aria-invalid={isEmptyNudge || undefined}
          placeholder={isEmptyNudge ? 'Type a title first' : isNarrow ? 'Add event' : `Add to ${calendar}…`}
          enterKeyHint="done"
          className={cx(
            'h-12 min-w-0 flex-1 bg-transparent text-para-m focus-visible:outline-none! md:text-para-s',
            isEmptyNudge ? 'placeholder:text-text-muted' : 'placeholder:text-text-faint',
          )}
        />

        <div className="contents md:ml-auto md:flex md:items-center md:self-stretch">
          <CalendarSelect calendars={calendarsList} value={calendar} onChange={pickCalendar} />

          <button
            type="submit"
            aria-label={`Add event to ${calendar}`}
            title="Add (Enter)"
            className={cx(
              'flex min-h-12 w-12 shrink-0 cursor-pointer items-center justify-center self-stretch border-l border-line transition-colors hover:bg-surface-raised hover:text-action focus-visible:-outline-offset-2 motion-reduce:transition-none',
              title.trim() ? 'text-text' : 'text-text-faint',
            )}>
            <EnterIcon size="size-4" aria-hidden />
          </button>
        </div>

        <span role="status" className="sr-only">
          {isEmptyNudge ? 'Type a title first' : added && <span key={added.id}>{added.message}</span>}
        </span>
      </form>
    </div>
  );
};

export default BoardQuickAdd;
