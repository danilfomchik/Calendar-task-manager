import {useEffect, useId, useRef, useState} from 'react';
import {useSelector} from 'react-redux';

import CalendarNameField from '@/components/common/CalendarNameField';
import {returnFocusAfterNaming} from '@/components/common/CalendarNameField/returnFocus';
import {TNameSubmitVia} from '@/components/common/CalendarNameField/types';
import Modal from '@/components/common/Modal';
import NameRefusal from '@/components/common/NameRefusal';
import ArrowDown from '@/components/ui/icons/ArrowDown';
import CheckIcon from '@/components/ui/icons/CheckIcon';
import DeleteIcon from '@/components/ui/icons/DeleteIcon';
import EditIcon from '@/components/ui/icons/EditIcon';
import {useMediaQuery} from '@/hooks/useMediaQuery';
import {useOpeningItem} from '@/hooks/useOpeningItem';
import {useCalendarsMonth} from '@/pages/Calendars/CalendarsMonthContext';
import {useDisplayColor, usePreview} from '@/pages/Calendars/CalendarsPreviewContext';
import ColorPalette from '@/pages/Calendars/components/ColorPalette';
import CustomColor from '@/pages/Calendars/components/CustomColor';
import DeleteCalendarDialog from '@/pages/Calendars/components/DeleteCalendarDialog';
import {recolourCalendar, renameCalendar} from '@/redux/myCalendars/myCalendarsSlice';
import {selectCalendarsList} from '@/redux/myCalendars/selectors';
import {useAppDispatch} from '@/redux/store';
import {getCalendarNameError, getPaletteColorName} from '@/services/calendars';
import {getScrollBehavior} from '@/services/dom';
import {HAIRLINE_CONTROL_CLASS, calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import CompactBar from './CompactBar';
import HeaderDock from './HeaderDock';
import HeroMark from './HeroMark';
import {caretOffsetAt} from './caretOffset';
import {TCalendarHeroProps} from './types';
import {useHeroAway} from './useHeroAway';

// The name's row, type and Rename hint, shared by the name and the field it turns into while renamed
const NAME_ROW_CLASS = 'flex min-h-11 min-w-0 items-center gap-3 px-2 transition-colors';
const NAME_TYPE_CLASS =
  'font-headline text-[2.25rem] leading-[1.1] font-extrabold text-text sm:text-[2.5rem] @xl:text-[2.75rem]';
const NAME_HINT_CLASS = 'flex shrink-0 items-center gap-1.5 text-para-s';

// The hero of the picked calendar: its colour mark and name (click to rename), its events in the shown month, Delete,
// then the palette (ColorPalette, the twelve named colours and their caption) with a custom colour beside it (below md
// folded into one colour row, its tiles opening in a layer over the month). Changes save as made. It is kept short so
// the month grid below shows at first paint: the mark is mark-sized beside the name and the colours are one hairline
// strip.
// From lg, once it starts to scroll off the top it collapses into the compact bar (CompactBar), full width, which the
// page's sticky strip (`barHost`) holds. Below lg the page header stays pinned instead, and once the name has gone
// under it the name docks there (HeaderDock, drawn into `dockHost`). It sizes by its own width, not the screen's (a
// container query, `@xl` = 36rem).
const CalendarHero = ({
  calendar,
  count,
  monthCount,
  barHost = null,
  dockHost = null,
  onDeleted,
}: TCalendarHeroProps) => {
  const dispatch = useAppDispatch();
  const calendars = useSelector(selectCalendarsList);
  const {shortLabel} = useCalendarsMonth();
  const {savedId, markSaved, setDraft} = usePreview();
  const shownColor = useDisplayColor(calendar.id, calendar.color);
  const [isEditing, setIsEditing] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const nameButtonRef = useRef<HTMLButtonElement>(null);
  const nameTextRef = useRef<HTMLSpanElement>(null);
  // where the caret starts when the name turns into a field: where it was clicked
  const [caretAt, setCaretAt] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const nameRowRef = useRef<HTMLDivElement>(null);
  const isWide = useMediaQuery({size: 'lg', direction: 'from'});
  const isHeroAway = useHeroAway(heroRef, {isEnabled: isWide});
  // below lg: the name's bottom under the sticky header (whose height it reads, 64px or 72px from md)
  const isNameAway = useHeroAway(nameRowRef, {
    edge: 'bottom',
    offset: dockHost?.closest('header')?.offsetHeight ?? 64,
    isEnabled: !isWide && dockHost !== null,
  });
  const refusalId = useId();
  const deleteTitleId = useId();
  const paletteRegionId = useId();
  // phones keep the palette folded (see the colour button below)
  const isCompact = !useMediaQuery({size: 'md', direction: 'from'});
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const colourFoldRef = useRef<HTMLDivElement>(null);
  const colourButtonRef = useRef<HTMLButtonElement>(null);
  const {ref: deleteDialogRef, isOpen: isDeleting, handleOpen: openDelete, handleClose} = useOpeningItem();

  // the folded palette is a layer over the month: Esc (focus back on the colour row) or a press outside it closes it
  useEffect(() => {
    if (!isCompact || !isPaletteOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (!colourFoldRef.current?.contains(e.target as Node)) setIsPaletteOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;

      setIsPaletteOpen(false);
      colourButtonRef.current?.focus();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCompact, isPaletteOpen]);

  const stopEditing = (via?: TNameSubmitVia) => {
    setIsEditing(false);
    returnFocusAfterNaming(via, () => nameButtonRef.current);
  };

  const handleSubmit = (value: string, via: TNameSubmitVia) => {
    const isChanged = value.trim() !== calendar.name;
    const error = isChanged ? getCalendarNameError(calendars, value, calendar.id) : null;

    if (isChanged && !error) {
      dispatch(renameCalendar({id: calendar.id, name: value}));
      markSaved(calendar.id);
    }

    setRefusal(error && `${error} Kept “${calendar.name}”.`);
    stopEditing(via);
  };

  // "Customise": back up to the hero, with focus on the name, where renaming and the custom colour are
  const handleCustomise = () => {
    heroRef.current?.scrollIntoView({
      behavior: getScrollBehavior(),
      block: 'start',
    });
    nameButtonRef.current?.focus({preventScroll: true});
  };

  // On phones the tiles' layer covers the top of the month, so a tile's pick closes it: the new colour shows on the
  // grid at once, beside the hero's Saved. A custom colour keeps it open (`keepOpen`): its hue and lightness are set in
  // turn.
  const pickColor = (color: string, keepOpen = false) => {
    if (isCompact && isPaletteOpen && !keepOpen) {
      setIsPaletteOpen(false);
      colourButtonRef.current?.focus({preventScroll: true});
    }

    if (color === calendar.color) return;

    dispatch(recolourCalendar({id: calendar.id, color}));
    markSaved(calendar.id);
  };

  return (
    <>
      <CompactBar
        calendar={calendar}
        color={shownColor}
        monthCount={monthCount}
        isVisible={isWide && isHeroAway}
        host={barHost}
        onDelete={openDelete}
        onCustomise={handleCustomise}
      />
      <HeaderDock name={calendar.name} color={shownColor} isVisible={!isWide && isNameAway} host={dockHost} />
      <section
        ref={heroRef}
        aria-label={`${calendar.name}, details`}
        style={calendarColorStyle(shownColor)}
        className="@container min-w-0 scroll-mt-16">
        <div className="flex items-start gap-3 @xl:gap-5">
          <HeroMark color={shownColor} name={calendar.name} />

          <div className="min-w-0 flex-1">
            <div ref={nameRowRef}>
              {isEditing ? (
                // Renaming happens in the name itself: the same row, type and size, raised with the action's underline
                // and a caret, so nothing on the page moves or changes scale
                <div className={cx(NAME_ROW_CLASS, 'bg-surface-raised shadow-[inset_0_-2px_0_var(--color-action)]')}>
                  <CalendarNameField
                    defaultValue={calendar.name}
                    label={`Name of ${calendar.name}`}
                    onSubmit={handleSubmit}
                    onCancel={() => stopEditing()}
                    caretAt={caretAt}
                    className={cx(
                      NAME_TYPE_CLASS,
                      'w-full min-w-0 flex-1 border-0 bg-transparent p-0 caret-action outline-none',
                    )}
                  />
                  <span aria-hidden className={cx(NAME_HINT_CLASS, 'text-text-muted')}>
                    <EditIcon size="size-4" />
                    <span className="max-sm:sr-only">Rename</span>
                  </span>
                </div>
              ) : (
                <button
                  ref={nameButtonRef}
                  type="button"
                  aria-label={`Rename ${calendar.name}`}
                  aria-describedby={refusal ? refusalId : undefined}
                  onClick={e => {
                    setRefusal(null);
                    // a pointer click puts the caret where it landed; Enter or Space (no pointer, `detail` 0) at the
                    // end
                    setCaretAt(
                      e.detail && nameTextRef.current
                        ? caretOffsetAt(nameTextRef.current, e.clientX, e.clientY)
                        : calendar.name.length,
                    );
                    setIsEditing(true);
                  }}
                  className={cx(NAME_ROW_CLASS, 'group w-full cursor-text text-left hover:bg-surface-raised')}>
                  <span
                    ref={nameTextRef}
                    title={calendar.name}
                    className={cx(NAME_TYPE_CLASS, 'line-clamp-2 wrap-break-word sm:line-clamp-1')}>
                    {calendar.name}
                  </span>
                  <span className={cx(NAME_HINT_CLASS, 'text-text-faint group-hover:text-text-muted')}>
                    <EditIcon size="size-4" aria-hidden />
                    <span className="max-sm:sr-only">Rename</span>
                  </span>
                </button>
              )}
            </div>
            <NameRefusal id={refusalId} message={refusal} className={cx('px-2', refusal && 'pb-2')} />
            <div className="flex min-h-6 items-center justify-between gap-3">
              <p className="min-w-0 px-2 text-para-s text-text-muted tabular-nums">
                {/* "in Dec": the month's full name heads the grid right below */}
                <span className="text-text">{monthCount}</span> in {shortLabel} ·{' '}
                <span className="text-text">{count}</span> in total
                {savedId === calendar.id && (
                  <span className="ml-3 inline-flex animate-fade-in items-center gap-1 text-text">
                    <span className="text-action">
                      <CheckIcon size="size-4" aria-hidden />
                    </span>
                    Saved
                  </span>
                )}
              </p>
              {/* below lg Delete leaves the name's row for the end of this line, so the name keeps the width: quiet text
                  that turns rose under the pointer or focus, with a 44px tall hit area over the line */}
              <button
                type="button"
                aria-label={`Delete ${calendar.name}`}
                onClick={openDelete}
                className="relative -mr-1 inline-flex h-6 shrink-0 cursor-pointer items-center gap-1.5 px-1 text-para-s text-text-muted transition-colors before:absolute before:inset-x-0 before:-inset-y-2.5 before:content-[''] hover:text-danger focus-visible:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action lg:hidden">
                <DeleteIcon size="size-4" aria-hidden />
                Delete
              </button>
            </div>
          </div>

          <button
            type="button"
            aria-label={`Delete ${calendar.name}`}
            onClick={openDelete}
            className={cx(HAIRLINE_CONTROL_CLASS, 'shrink-0 hover:border-danger/40 hover:text-danger max-lg:hidden')}>
            <DeleteIcon size="size-4" aria-hidden />
            <span>Delete</span>
          </button>
        </div>

        <div ref={colourFoldRef} className={cx('mt-4 @xl:mt-3', isCompact && 'relative z-20')}>
          {isCompact && (
            // phones: the colour is one line (the swatch and its name); the twelve tiles open on demand in a layer over
            // the month below, so opening them moves nothing on the page
            <button
              ref={colourButtonRef}
              type="button"
              aria-expanded={isPaletteOpen}
              aria-controls={paletteRegionId}
              onClick={() => setIsPaletteOpen(open => !open)}
              className={cx(
                '-mx-3 flex min-h-14 w-[calc(100%+1.5rem)] cursor-pointer items-center gap-3 border-y border-line px-3 text-left text-para-m transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action',
                isPaletteOpen && 'bg-surface-raised',
              )}>
              <span className="flex-1 text-text-muted">Colour</span>
              <span
                aria-hidden
                className="size-3.5 shrink-0 bg-(--calendar-color)"
                style={calendarColorStyle(shownColor)}
              />
              <span className="min-w-0 truncate text-text">{getPaletteColorName(shownColor)}</span>
              <span
                aria-hidden
                className={cx(
                  'shrink-0 text-text-faint transition-transform duration-200',
                  isPaletteOpen && 'rotate-180',
                )}>
                <ArrowDown size="size-4" />
              </span>
            </button>
          )}
          {(!isCompact || isPaletteOpen) && (
            <div
              id={paletteRegionId}
              className={cx(
                // a panel of its own over the month, not a strip of page: the overlay surface, a strong hairline all
                // round, inset from the screen's edges and lifted by the popover's shadow
                isCompact &&
                  'absolute inset-x-0 top-full mt-2 animate-popover-in border border-line-strong bg-surface-overlay p-3 shadow-popover',
              )}>
              <ColorPalette
                label={`Colour of ${calendar.name}`}
                selectedColor={calendar.color}
                shownColor={shownColor}
                ownId={calendar.id}
                isFluid={isCompact}
                surface={isCompact ? 'overlay' : 'base'}
                onPick={pickColor}>
                <CustomColor
                  color={calendar.color}
                  name={calendar.name}
                  layout={isCompact ? 'stacked' : 'inline'}
                  surface={isCompact ? 'overlay' : 'base'}
                  onPreview={color => setDraft(color ? {id: calendar.id, color} : null)}
                  onPick={color => pickColor(color, true)}
                />
              </ColorPalette>
            </div>
          )}
        </div>

        {isDeleting && (
          <Modal refItem={deleteDialogRef} labelledBy={deleteTitleId} onClose={() => handleClose()}>
            <DeleteCalendarDialog
              calendar={calendar}
              count={count}
              titleId={deleteTitleId}
              onClose={() => handleClose()}
              onDeleted={onDeleted}
            />
          </Modal>
        )}
      </section>
    </>
  );
};

export default CalendarHero;
