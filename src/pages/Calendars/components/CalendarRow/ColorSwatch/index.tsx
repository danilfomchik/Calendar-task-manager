import {KeyboardEvent, useId, useRef, useState} from 'react';
import {useSelector} from 'react-redux';

import CalendarDot from '@/components/common/CalendarDot';
import Popover from '@/components/common/Popover';
import CheckIcon from '@/components/ui/icons/CheckIcon';
import {recolourCalendar} from '@/redux/myCalendars/myCalendarsSlice';
import {selectCalendarsList} from '@/redux/myCalendars/selectors';
import {useAppDispatch} from '@/redux/store';
import {getPaletteColorName} from '@/services/calendars';
import {CALENDAR_PALETTE} from '@/services/constants';
import {cx} from '@/services/utils';

import {TColorSwatchProps} from './types';

// A row's swatch: its Calendar dot as a button opening the fixed palette. Every colour is named, and one another
// calendar already has says so in text ("Used by Garden"), but stays selectable: two calendars may share a colour.
// Arrow keys move through the colours, Esc closes (Popover) and focus returns to the swatch.
const ColorSwatch = ({calendar}: TColorSwatchProps) => {
  const dispatch = useAppDispatch();
  const calendars = useSelector(selectCalendarsList);
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const colorName = getPaletteColorName(calendar.color);

  const pick = (color: string) => {
    if (color !== calendar.color) dispatch(recolourCalendar({id: calendar.id, color}));
    setIsOpen(false);
  };

  const handleOptionKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const move =
      e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!move) return;

    e.preventDefault();
    const options = Array.from(e.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role=option]') ?? []);
    options[(options.indexOf(e.currentTarget) + move + options.length) % options.length]?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-label={`Colour of ${calendar.name}: ${colorName}`}
        title={`Colour: ${colorName}`}
        onClick={() => setIsOpen(prev => !prev)}
        className={cx(
          'flex size-11 shrink-0 cursor-pointer items-center justify-center border border-transparent transition-colors hover:border-line-strong md:size-9',
          isOpen && 'border-line-strong bg-surface-raised',
        )}>
        <CalendarDot color={calendar.color} className="size-3" />
      </button>

      <Popover
        isOpen={isOpen}
        anchorRef={triggerRef}
        onClose={() => setIsOpen(false)}
        label={`Colour of ${calendar.name}`}
        id={listId}
        width={320}
        align="start"
        className="p-1">
        <div role="listbox" aria-label={`Colour of ${calendar.name}`} className="grid grid-cols-2">
          {CALENDAR_PALETTE.map(({name, color}) => {
            const isPicked = color === calendar.color.toLowerCase();
            const usedBy = calendars.find(other => other.id !== calendar.id && other.color.toLowerCase() === color);

            return (
              <button
                key={color}
                type="button"
                role="option"
                aria-selected={isPicked}
                autoFocus={isPicked}
                onClick={() => pick(color)}
                onKeyDown={handleOptionKeyDown}
                className={cx(
                  'flex h-11 min-w-0 cursor-pointer items-center gap-2.5 px-2.5 text-left transition-colors hover:bg-chip motion-reduce:transition-none',
                  isPicked ? 'bg-chip text-text' : 'text-text-muted',
                )}>
                <CalendarDot color={color} className="size-3" />
                <span className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="truncate text-para-s">{name}</span>
                  {usedBy && <span className="truncate text-caption text-text-faint">Used by {usedBy.name}</span>}
                </span>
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

export default ColorSwatch;
