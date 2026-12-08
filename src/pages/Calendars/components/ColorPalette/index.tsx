import {useEffect, useRef, useState} from 'react';
import {useSelector} from 'react-redux';

import CheckIcon from '@/components/ui/icons/CheckIcon';
import {selectCalendarsList} from '@/redux/myCalendars/selectors';
import {getContrastInk, getPaletteColorName} from '@/services/calendars';
import {CALENDAR_PALETTE} from '@/services/constants';
import {handleListboxArrowKeys} from '@/services/dom';
import {calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import {TColorPaletteProps} from './types';

// The twelve named colours, the one palette of the page (the hero's colours, the New calendar row's popover): square
// tiles split by 1px gaps, two rows of six, one strip of twelve once a container around it is `@xl`. 44px on phones,
// 36px from md; `isFluid` stretches them across the width. The picked tile wears the check and a ring; a colour another
// calendar has carries a small round dot (round means a calendar) and stays selectable, as two calendars may share a
// colour.
// Below the tiles a caption names the colour pointed at or focused, else the shown one, and who else uses it ("Colour ·
// Rust · Used by Garden"), so names and taken colours read on touch too. It is a listbox with one tab stop (the picked
// colour): the arrow keys move between colours and Enter, Space or a click picks one.
const ColorPalette = ({
  label,
  selectedColor,
  shownColor = selectedColor,
  ownId,
  onPick,
  onPreview,
  isFocusedOnMount = false,
  isFluid = false,
  surface = 'base',
  children,
}: TColorPaletteProps) => {
  const calendars = useSelector(selectCalendarsList);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  // the newer of the two leads: arrowing from under a still pointer names the focused colour
  const [lastInput, setLastInput] = useState<'pointer' | 'keyboard'>('pointer');
  const pointed = lastInput === 'keyboard' ? (focused ?? hovered) : (hovered ?? focused);
  const captionColor = pointed ?? shownColor;
  const tabStop = CALENDAR_PALETTE.some(({color}) => color === selectedColor)
    ? selectedColor
    : CALENDAR_PALETTE[0].color;

  const usersOf = (color: string) =>
    calendars
      .filter(other => other.id !== ownId && other.color === color)
      .map(({name}) => name)
      .join(', ');
  const captionUsers = usersOf(captionColor);

  // latest onPreview, so a caller passing a new function each render doesn't re-announce the same colour
  const onPreviewRef = useRef(onPreview);
  useEffect(() => {
    onPreviewRef.current = onPreview;
  });
  useEffect(() => {
    onPreviewRef.current?.(pointed);
  }, [pointed]);

  return (
    <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
      <div className={isFluid ? 'w-full' : 'w-fit'}>
        <div
          role="listbox"
          aria-label={label}
          aria-orientation="horizontal"
          onMouseLeave={() => setHovered(null)}
          className="grid grid-cols-6 gap-px @xl:grid-cols-12">
          {CALENDAR_PALETTE.map(({name, color}) => {
            const isPicked = color === selectedColor;
            const users = usersOf(color);

            return (
              <button
                key={color}
                type="button"
                role="option"
                aria-selected={isPicked}
                aria-label={users ? `${name}, used by ${users}` : name}
                tabIndex={color === tabStop ? 0 : -1}
                autoFocus={isFocusedOnMount && color === tabStop}
                onClick={() => onPick(color)}
                onMouseEnter={() => {
                  setHovered(color);
                  setLastInput('pointer');
                }}
                onFocus={() => {
                  setFocused(color);
                  setLastInput('keyboard');
                }}
                onBlur={() => setFocused(null)}
                onKeyDown={e => handleListboxArrowKeys(e, 'grid')}
                style={{...calendarColorStyle(color), color: getContrastInk(color)}}
                className={cx(
                  'relative flex bg-(--calendar-color) cursor-pointer items-center justify-center outline-offset-2 focus-visible:z-2',
                  isFluid ? 'h-11 w-full' : 'size-11 md:size-9',
                  isPicked &&
                    cx(
                      'z-1 ring-2 ring-text ring-offset-2',
                      surface === 'overlay' ? 'ring-offset-surface-overlay' : 'ring-offset-surface-base',
                    ),
                )}>
                {isPicked && <CheckIcon size="size-4" aria-hidden />}
                {users && <span aria-hidden className="absolute top-1 right-1 size-1.5 rounded-full bg-current" />}
              </button>
            );
          })}
        </div>

        {/* as wide as the tiles, never wider: a long name wraps under them */}
        <p aria-hidden className="mt-2 w-0 min-w-full text-caption text-text-faint">
          Colour <span className="text-text-muted">· {getPaletteColorName(captionColor)}</span>
          {captionUsers && <> · Used by {captionUsers}</>}
        </p>
      </div>

      {children}
    </div>
  );
};

export default ColorPalette;
