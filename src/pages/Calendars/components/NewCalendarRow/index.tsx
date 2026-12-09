import {useEffect, useId, useRef, useState} from 'react';

import CalendarNameField from '@/components/common/CalendarNameField';
import {returnFocusAfterNaming} from '@/components/common/CalendarNameField/returnFocus';
import {TNameSubmitVia} from '@/components/common/CalendarNameField/types';
import {useNewCalendarName} from '@/components/common/CalendarNameField/useNewCalendarName';
import NameRefusal from '@/components/common/NameRefusal';
import Popover from '@/components/common/Popover';
import {useMediaQuery} from '@/hooks/useMediaQuery';
import ColorBlock from '@/pages/Calendars/components/ColorBlock';
import ColorPalette from '@/pages/Calendars/components/ColorPalette';
import CustomColor from '@/pages/Calendars/components/CustomColor';
import {
  CALENDAR_ROW_LINE_CLASS,
  DOT_SLOT_CLASS,
  NEW_CALENDAR_TRIGGER_ATTRIBUTE,
  NO_HANDLE_INDENT_CLASS,
  ROW_REFUSAL_INDENT_CLASS,
} from '@/pages/Calendars/constants';
import {TCalendarId} from '@/redux/myCalendars/types';
import {getPaletteColorName} from '@/services/calendars';
import {getScrollBehavior} from '@/services/dom';
import {calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import {TNewCalendarRowProps} from './types';

// The new calendar's name field, at the end of the list, where the calendar will land. The page's New calendar button
// (beside the list's heading from lg, in the Calendars sheet's header below) opens it through `addRequest`: a focused
// name field beside a swatch, the colour the calendar will get (the first unused, or one chosen first in the popover:
// the hero's ColorPalette with the custom colour under it). Enter or leaving the field creates it at the end of the
// list (useNewCalendarName); opening the colours doesn't count as leaving the field. Closed, the row is gone, unless it
// still has a refused name to explain.
const NewCalendarRow = ({addRequest = 0, onCreated}: TNewCalendarRowProps) => {
  const [isAdding, setIsAdding] = useState(false);
  // set while the field closes on a calendar just made: the page then moves focus to its row, so it isn't sent back
  const isClosingOnCreate = useRef(false);

  // Esc sends focus back to the New button that opened the field; a made calendar's focus is the page's (its row)
  const stopAdding = (via?: TNameSubmitVia) => {
    setIsAdding(false);

    if (isClosingOnCreate.current) {
      isClosingOnCreate.current = false;

      return;
    }

    returnFocusAfterNaming(via, () => document.querySelector<HTMLElement>(`[${NEW_CALENDAR_TRIGGER_ATTRIBUTE}]`));
  };

  const handleCreated = (id: TCalendarId, via: TNameSubmitVia) => {
    isClosingOnCreate.current = true;
    onCreated?.(id, via);
  };

  const {color, refusal, refusalId, fieldProps, setPickedColor, clearRefusal} = useNewCalendarName(
    stopAdding,
    handleCreated,
  );
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const isPaletteOpenRef = useRef(false);
  const swatchRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const paletteId = useId();
  // the popover fits the palette: six 36px tiles from md, six 44px ones below, plus its padding
  const isMdUp = useMediaQuery({size: 'md', direction: 'from'});
  // the colour pointed at in the palette, or on its way in the custom colour, shown on the swatch before it is picked
  const [previewColor, setPreviewColor] = useState<string | null>(null);
  const [customPreview, setCustomPreview] = useState<string | null>(null);
  const shownColor = previewColor ?? customPreview ?? color;
  const colorName = getPaletteColorName(shownColor);

  // asked to open: the field opens (and takes focus itself), an old refusal goes, and the row comes into view
  const rowRef = useRef<HTMLLIElement>(null);
  const clearRefusalRef = useRef(clearRefusal);
  clearRefusalRef.current = clearRefusal;
  useEffect(() => {
    if (!addRequest) return;

    clearRefusalRef.current();
    setIsAdding(true);
    requestAnimationFrame(() =>
      rowRef.current?.scrollIntoView({
        behavior: getScrollBehavior(),
        block: 'nearest',
      }),
    );
  }, [addRequest]);

  const setPalette = (isOpen: boolean) => {
    isPaletteOpenRef.current = isOpen;
    setIsPaletteOpen(isOpen);
  };

  // closing the palette hands focus back to the name, so typing carries on
  const closePalette = () => {
    setPalette(false);
    setPreviewColor(null);
    setCustomPreview(null);
    window.setTimeout(() => nameRef.current?.querySelector('input')?.focus(), 0);
  };

  // the name field loses focus to the palette: that is choosing a colour, not leaving the row
  const handleSubmit: typeof fieldProps.onSubmit = (value, via) => {
    if (via === 'blur' && isPaletteOpenRef.current) return;

    fieldProps.onSubmit(value, via);
  };

  if (!isAdding && !refusal) return null;

  return (
    <li ref={rowRef} className="border-b border-line">
      {isAdding && (
        <div className={cx(CALENDAR_ROW_LINE_CLASS, NO_HANDLE_INDENT_CLASS)}>
          <span className={DOT_SLOT_CLASS}>
            <button
              ref={swatchRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={isPaletteOpen}
              aria-controls={isPaletteOpen ? paletteId : undefined}
              aria-label={`Colour of the new calendar: ${colorName}`}
              title={`Colour: ${colorName}`}
              // keeps focus in the name field, so a click on the swatch doesn't read as leaving it
              onMouseDown={e => e.preventDefault()}
              onClick={() => setPalette(!isPaletteOpen)}
              style={calendarColorStyle(shownColor)}
              className="size-full cursor-pointer outline-offset-2">
              <ColorBlock color={shownColor} />
            </button>
          </span>
          <Popover
            isOpen={isPaletteOpen}
            anchorRef={swatchRef}
            onClose={closePalette}
            label="Colour of the new calendar"
            id={paletteId}
            width={isMdUp ? 248 : 296}
            align="start"
            className="p-3">
            <ColorPalette
              label="Colour of the new calendar"
              selectedColor={color}
              shownColor={customPreview ?? color}
              ownId={null}
              surface="overlay"
              isFocusedOnMount
              onPreview={setPreviewColor}
              onPick={picked => {
                setPickedColor(picked);
                closePalette();
              }}>
              {/* a colour of one's own, set before the calendar exists; the popover stays open while it is tuned */}
              <div className="w-full border-t border-line pt-3">
                <CustomColor
                  color={color}
                  name="the new calendar"
                  layout="stacked"
                  surface="overlay"
                  onPreview={setCustomPreview}
                  onPick={setPickedColor}
                />
              </div>
            </ColorPalette>
          </Popover>
          <div ref={nameRef} className="min-w-0 flex-1">
            <CalendarNameField {...fieldProps} onSubmit={handleSubmit} />
          </div>
        </div>
      )}

      <NameRefusal id={refusalId} message={refusal} className={cx(ROW_REFUSAL_INDENT_CLASS, refusal && 'pb-2.5')} />
    </li>
  );
};

export default NewCalendarRow;
