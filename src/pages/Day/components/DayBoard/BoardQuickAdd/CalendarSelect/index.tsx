import {KeyboardEvent, useId, useRef, useState} from 'react';

import CalendarDot from '@/components/common/CalendarDot';
import Popover from '@/components/common/Popover';
import ArrowDown from '@/components/ui/icons/ArrowDown';
import CheckIcon from '@/components/ui/icons/CheckIcon';
import {TCalendarId} from '@/redux/myCalendars/types';
import {getCalendarColor, getCalendarName} from '@/services/calendars';
import {NO_CALENDAR, NO_CALENDAR_COLOR, NO_CALENDAR_NAME} from '@/services/constants';
import {cx} from '@/services/utils';

import {TCalendarSelectProps} from './types';

// The phone calendar picker for Quick add: a trigger showing the picked calendar's Calendar dot and name, and a
// listbox in the shared Popover (full width with a 16px inset on phones, flipping above the bar since the bar is at
// the bottom of the screen). Rows are 48px tall for thumbs; the picked one carries a check and the chip tint, as the
// wide radio picker does. Arrow keys move through the rows, Enter/Space picks, Esc closes (Popover) and focus returns
// to the trigger. "No calendar" leads the list, before the calendars in their order.
const CalendarSelect = ({calendars, value, onChange}: TCalendarSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const valueName = getCalendarName(calendars, value);
  const options = [{id: null, name: NO_CALENDAR_NAME, color: NO_CALENDAR_COLOR}, ...calendars];

  const pick = (calendarId: TCalendarId | null) => {
    onChange(calendarId);
    setIsOpen(false);
  };

  const handleOptionKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const move = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!move) return;

    e.preventDefault();
    const options = Array.from(e.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role=option]') ?? []);
    const next = options[(options.indexOf(e.currentTarget) + move + options.length) % options.length];
    next?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-label={`Calendar: ${valueName}`}
        onClick={() => setIsOpen(prev => !prev)}
        className="flex h-12 max-w-36 cursor-pointer items-center gap-1.5 border-l border-line pr-2 pl-2.5 text-para-m text-text transition-colors hover:bg-surface-raised focus-visible:-outline-offset-2 motion-reduce:transition-none max-[340px]:max-w-none">
        <CalendarDot color={getCalendarColor(calendars, value)} />
        <span className="truncate max-[340px]:sr-only">{valueName}</span>
        <span
          aria-hidden
          className={cx(
            'shrink-0 text-text-muted transition-transform motion-reduce:transition-none',
            isOpen && 'rotate-180',
          )}>
          <ArrowDown size="size-4" />
        </span>
      </button>

      <Popover
        isOpen={isOpen}
        anchorRef={triggerRef}
        onClose={() => setIsOpen(false)}
        label="Calendar"
        id={listId}
        width={224}
        className="p-1">
        <div role="listbox" aria-label="Calendar" className="flex flex-col">
          {options.map(({id, name, color}) => {
            const isPicked = id === value;

            return (
              <button
                key={id ?? NO_CALENDAR}
                type="button"
                role="option"
                aria-selected={isPicked}
                autoFocus={isPicked}
                onClick={() => pick(id)}
                onKeyDown={handleOptionKeyDown}
                className={cx(
                  'flex h-12 w-full cursor-pointer items-center gap-3 px-3 text-left text-para-m transition-colors hover:bg-chip motion-reduce:transition-none',
                  isPicked ? 'bg-chip text-text' : 'text-text-muted',
                )}>
                <CalendarDot color={color} className="size-2.5" />
                <span className="min-w-0 flex-1 truncate">{name}</span>
                {isPicked && (
                  <span aria-hidden className="text-action">
                    <CheckIcon size="size-4" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </Popover>
    </>
  );
};

export default CalendarSelect;
