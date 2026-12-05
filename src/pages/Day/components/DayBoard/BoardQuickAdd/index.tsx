import CalendarDot from '@/components/common/CalendarDot';
import EnterIcon from '@/components/ui/icons/EnterIcon';
import {useMatchMedia} from '@/hooks/useMatchMedia';
import {TEXT_FIELD_GROUP_FOCUS_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';

import {useBoardQuickAdd} from '../useBoardQuickAdd';
import CalendarSelect from './CalendarSelect';
import {TBoardQuickAddProps} from './types';

// Quick add as the board's command line: a prompt, a title, a calendar to pick and Enter. Enter or the trailing
// button adds the event to the Viewed day (an empty one nudges the field). A screen-reader-only status line speaks both
// outcomes: the nudge, or which calendar the event went to (the board itself is the visual confirmation). The calendar
// picker is the custom CalendarSelect (a listbox popover) at every width. Calendar colour stays on the two Calendar dots
// (the leading one and the select's); the frame is interface chrome: a neutral field-line at rest, the text fields'
// green ring while the title has focus and rose for the empty-title nudge, so a red calendar never reads as an error
// and a dark one never hides focus.
// On phones the line is the thumb-zone bar: the Day page's foot, outside the scroller, under the Details sheet's strip (it
// rides above the keyboard, which resizes the layout). From md it leads the events board as a bordered command line;
// from lg it sticks to the top of the page's scroller on a band of the page colour (the board's own padding at rest), so
// it stays in reach while a busy day's rows scroll under it. The band's last 12px fade out, so rows soften into it
// rather than being sliced at a hard edge; at rest that strip covers only the gap above the board, so nothing shows.
const BoardQuickAdd = ({date}: TBoardQuickAddProps) => {
  const {
    inputRef,
    calendarsList,
    calendar,
    calendarName,
    calendarColor,
    title,
    isEmptyNudge,
    added,
    handleSubmit,
    changeTitle,
    pickCalendar,
  } = useBoardQuickAdd(date);

  // under 360px the calendar name no longer fits beside a readable title, so the placeholder drops it; it drops "No
  // calendar" too, which the select beside it already shows
  const isNarrow = useMatchMedia('(max-width: 359px)');

  return (
    <div className="lg:sticky lg:top-0 lg:z-10 lg:-my-4 lg:bg-[linear-gradient(to_bottom,var(--color-surface-base)_calc(100%-0.75rem),transparent)] lg:py-4 max-md:shrink-0 max-md:border-t max-md:border-line max-md:bg-surface-raised max-md:px-3 max-md:pt-2 max-md:pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <form
        aria-label="Quick add"
        onSubmit={handleSubmit}
        className={cx(
          'grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-3 border border-field-line bg-surface-sunken pl-3 md:flex transition-colors motion-reduce:transition-none',
          TEXT_FIELD_GROUP_FOCUS_CLASS,
          isEmptyNudge && 'border-danger! shadow-[0_0_0_1px_var(--color-danger)]!',
        )}>
        <CalendarDot color={calendarColor} className="size-2.5" />
        <input
          ref={inputRef}
          value={title}
          onChange={e => changeTitle(e.target.value)}
          aria-label={`Event title, adds to ${calendarName}`}
          aria-invalid={isEmptyNudge || undefined}
          placeholder={
            isEmptyNudge
              ? 'Type a title first'
              : isNarrow || calendar === null
                ? 'Add event'
                : `Add to ${calendarName}…`
          }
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
            aria-label={`Add event to ${calendarName}`}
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
