import {CSSProperties, useEffect, useRef, useState} from 'react';
import {useSelector} from 'react-redux';

import {TNameSubmitVia} from '@/components/common/CalendarNameField/types';
import EmptyMonthNote from '@/components/common/EmptyMonthNote';
import PlusIcon from '@/components/ui/icons/PlusIcon';
import {useMatchMedia} from '@/hooks/useMatchMedia';
import {useMediaQuery} from '@/hooks/useMediaQuery';
import {useCalendarsMonth} from '@/pages/Calendars/CalendarsMonthContext';
import {usePreview} from '@/pages/Calendars/CalendarsPreviewContext';
import CalendarHero from '@/pages/Calendars/components/CalendarHero';
import CalendarListItem from '@/pages/Calendars/components/CalendarListItem';
import CalendarsSheet from '@/pages/Calendars/components/CalendarsSheet';
import {CALENDARS_SHEET_PEEK} from '@/pages/Calendars/components/CalendarsSheet/constants';
import MonthGrid from '@/pages/Calendars/components/MonthGrid';
import NewCalendarRow from '@/pages/Calendars/components/NewCalendarRow';
import NoCalendarListItem from '@/pages/Calendars/components/NoCalendarListItem';
import {NEW_CALENDAR_TRIGGER_ATTRIBUTE, SHEET_LIST_CLASS} from '@/pages/Calendars/constants';
import {useMonthMarks} from '@/pages/Calendars/useMonthMarks';
import {WEEK_HEIGHT_PROPERTY, useSheetRoom} from '@/pages/Calendars/useSheetRoom';
import {selectAllTimeEventCounts, selectMonthEventCounts} from '@/redux/myCalendars/selectors';
import {TCalendarId} from '@/redux/myCalendars/types';
import {RootState} from '@/redux/store';
import {NO_CALENDAR} from '@/services/constants';
import {formatCalendarsCount} from '@/services/dateUtils';
import {getScrollBehavior} from '@/services/dom';
import {cx} from '@/services/utils';

import {TCalendarsWorkspaceProps} from './types';

// How to bring another calendar forward in the grid (from lg, where the list is beside it): by pointing at it where a
// pointer can hover, else by picking it
const compareHint = (canHover: boolean) =>
  canHover ? 'Hover or focus a calendar in the list to compare.' : 'Pick a calendar in the list to compare.';

// The Calendars workspace: pick a calendar in the list and its hero (name, rename, all twelve colours, delete) sits
// above the month grid, which shows every calendar's events. The picked calendar's events are in full colour and the
// rest step back; hovering or focusing another calendar in the list brings that one forward instead, so calendars are
// compared by hovering or focusing them.
// From lg the list is a column beside the hero. Below lg the page is the hero over the month, and the list is the
// Calendars sheet docked at the foot of the screen (CalendarsSheet): its strip switches calendars with a tap, and open
// it holds the whole list, where calendars are picked, reordered and added; picking one there closes it and brings the
// hero back into view.
const CalendarsWorkspace = ({
  calendars,
  listRef,
  headingRef,
  rowReorder,
  barHost,
  dockHost,
  selectedId,
  onSelect,
  onDeleted,
  onCreated,
  onSheetPeekChange,
}: TCalendarsWorkspaceProps) => {
  const {monthKey, label} = useCalendarsMonth();
  const counts = useSelector(selectAllTimeEventCounts);
  const monthCounts = useSelector((state: RootState) => selectMonthEventCounts(state, monthKey));
  const noCalendarCount = counts[NO_CALENDAR] ?? 0;
  const {draft} = usePreview();
  const isWide = useMediaQuery({size: 'lg', direction: 'from'});
  const canHover = useMatchMedia('(hover: hover)');
  const [hoveredId, setHoveredId] = useState<TCalendarId | null>(null);
  const selected = calendars.find(({id}) => id === selectedId) ?? calendars[0];
  const {marks, dayCalendars, total} = useMonthMarks(calendars, draft);
  // the hero, scrolled back to (the page's top below lg) when a calendar is picked or made in the sheet
  const heroAreaRef = useRef<HTMLDivElement>(null);
  // the month grid's section, whose foot the collapsed sheet's header grows up to below lg
  const gridAreaRef = useRef<HTMLElement>(null);
  // below lg the weeks take the screen under the hero less the sheet's header, and the collapsed sheet's header grows
  // up to the grid's foot, so no strip of page sits between them and the page doesn't scroll
  const {peek: sheetPeek, weekHeight} = useSheetRoom(gridAreaRef, CALENDARS_SHEET_PEEK, !isWide && !!selected);

  useEffect(() => {
    onSheetPeekChange(sheetPeek);
  }, [sheetPeek, onSheetPeekChange]);
  // the calendar whose events the grid shows in full colour: the one pointed at, else the picked one (which the hero
  // shows) a page scrolled under a still pointer fires no mouseleave: drop the hover once no row is hovered or focused.
  // The page scrolls inside `main` and the list column scrolls by itself, and scroll events don't bubble, so this
  // listens for any scroll on the way down (capture) rather than on the window, which never scrolls here
  useEffect(() => {
    const dropStaleHover = () => {
      if (!listRef.current?.querySelector('li:hover, li:focus-within')) {
        setHoveredId(null);
      }
    };

    document.addEventListener('scroll', dropStaleHover, {capture: true, passive: true});

    return () => document.removeEventListener('scroll', dropStaleHover, {capture: true});
  }, [listRef]);
  const emphasized = calendars.find(({id}) => id === hoveredId) ?? selected;

  // below lg: whether the Calendars sheet is open, and the green add's request for the list's New calendar field
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [addRequest, setAddRequest] = useState(0);

  const scrollToHero = () =>
    heroAreaRef.current?.scrollIntoView({
      behavior: getScrollBehavior(),
      block: 'start',
    });

  // a made calendar is picked by the page: below lg the sheet closes on it and its hero comes back into view, unless
  // the name was left by a tap (which may have been on the page itself)
  const handleCreated = (id: TCalendarId, via: TNameSubmitVia) => {
    onCreated(id, via);

    if (isWide || via === 'blur') return;

    setIsSheetOpen(false);
    scrollToHero();
  };

  const selectFromList = (id: TCalendarId) => {
    onSelect(id);

    if (isWide) return;

    setIsSheetOpen(false);
    scrollToHero();
  };

  // The page's heading, "4 calendars" in the Day page's events-total style: from lg it heads the list (the month
  // heading beside it names the month the counts are for, and each row's screen-reader text says it too); below lg the
  // Calendars sheet's header shows the same words, so here it is for screen readers (and focus) only
  const heading = (
    <h1
      ref={headingRef}
      tabIndex={-1}
      className={cx('outline-none', isWide ? 'min-w-0 font-headline text-figure text-text tabular-nums' : 'sr-only')}>
      {formatCalendarsCount(calendars.length)}
    </h1>
  );

  // the New calendar field at the end of the list, opened by the page's New button (here, or the sheet's below lg)
  const requestAdd = () => setAddRequest(n => n + 1);

  // The list, from lg under the heading and its New button (the page's one filled control, the action's green, so
  // making a calendar is found where the calendars are counted, not under however many there are); in the Calendars
  // sheet a gap under the sheet's header tops the rows
  const list = (
    <>
      {isWide && (
        <div className="flex items-center justify-between gap-3 pb-3">
          {heading}
          <button
            type="button"
            aria-label="New calendar"
            {...{[NEW_CALENDAR_TRIGGER_ATTRIBUTE]: ''}}
            onClick={requestAdd}
            className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 bg-action pr-4 pl-3 text-para-s font-medium text-action-ink transition-[filter] hover:brightness-110 active:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action">
            <PlusIcon size="size-5" strokeWidth={2} aria-hidden />
            New
          </button>
        </div>
      )}
      <ul ref={listRef} aria-label="Calendars" className={isWide ? 'border-t border-line' : SHEET_LIST_CLASS}>
        {calendars.map((calendar, index) => (
          <CalendarListItem
            key={calendar.id}
            calendar={calendar}
            monthCount={monthCounts[calendar.id] ?? 0}
            monthShare={total ? (monthCounts[calendar.id] ?? 0) / total : 0}
            isSelected={calendar.id === selected?.id}
            onSelect={() => selectFromList(calendar.id)}
            onHover={isHovering =>
              setHoveredId(prev => (isHovering ? calendar.id : prev === calendar.id ? null : prev))
            }
            reorder={rowReorder(calendar, index)}
            surface={isWide ? 'base' : 'raised'}
          />
        ))}

        <NewCalendarRow addRequest={addRequest} onCreated={handleCreated} />

        {noCalendarCount > 0 && <NoCalendarListItem monthCount={monthCounts[NO_CALENDAR] ?? 0} />}
      </ul>
    </>
  );

  return (
    <div
      // below lg the page keeps room at its foot for the collapsed sheet, so the grid is never under it (less the pixel
      // the sheet's rounded-up peek may tuck over the grid's foot, so that pixel doesn't make the page scroll)
      style={isWide ? undefined : {paddingBottom: sheetPeek - 1}}
      className="mt-1 flex flex-1 flex-col md:mt-2">
      {!isWide && heading}
      <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[22rem_minmax(0,1fr)] xl:gap-12">
        {/* held under the sticky head (52px) and the compact bar (64px). Its height is capped by where it starts in the
            page (144px down, with the page's 24px foot), not where it pins (132px): a long list capped from the pin
            ran 12px past the screen and the page scrolled */}
        {isWide && (
          <div className="sticky top-33 self-start max-h-[calc(100dvh-10.5rem)] min-w-0 overflow-y-auto">{list}</div>
        )}

        {selected ? (
          // scrolled to clear of the sticky head (from lg) or the sticky header (below)
          <div ref={heroAreaRef} className="flex min-w-0 flex-1 scroll-mt-20 flex-col pt-3 lg:scroll-mt-16 lg:pt-0">
            <CalendarHero
              key={selected.id}
              calendar={selected}
              count={counts[selected.id] ?? 0}
              monthCount={monthCounts[selected.id] ?? 0}
              barHost={barHost}
              dockHost={dockHost}
              onDeleted={onDeleted}
            />

            <section
              ref={gridAreaRef}
              aria-label={`${label}, all calendars`}
              style={weekHeight ? ({[WEEK_HEIGHT_PROPERTY]: `${weekHeight}px`} as CSSProperties) : undefined}
              className="mt-3 flex flex-col lg:mt-6 lg:flex-1">
              {/* the month it shows, a polite live region so a new month (‹ Today › in the header, a swipe) is
                  announced; below lg for screen readers only, so the grid sits right under the hero (the hero's counts,
                  the sheet's header and Back already name the month) */}
              <h2 aria-live="polite" className="min-w-0 truncate text-h5 text-text tabular-nums max-lg:sr-only">
                {label}
              </h2>
              {/* whose events are in full colour, and how to compare (from lg, beside the list); an empty month says so
                  as on Home: under the month's name from lg, over the grid below lg (MonthGrid) */}
              {isWide &&
                (total ? (
                  <p className="mt-1 min-w-0 text-para-s text-text-muted">
                    <span className="text-text">{emphasized?.name}</span> in full colour. {compareHint(canHover)}
                  </p>
                ) : (
                  <EmptyMonthNote monthKey={monthKey} className="mt-1" />
                ))}
              <div className="flex min-h-0 flex-col lg:mt-3 lg:flex-1">
                <MonthGrid
                  monthKey={monthKey}
                  marksByDate={marks}
                  calendarsByDate={dayCalendars}
                  focusKey={emphasized?.id ?? null}
                />
              </div>
            </section>
          </div>
        ) : (
          <p className="pt-3 text-para-m text-text-muted lg:pt-0">
            No calendars yet. Add your first one with New {isWide ? 'on the left' : 'below'}.
          </p>
        )}
      </div>

      {!isWide && (
        <CalendarsSheet
          calendars={calendars}
          selectedId={selected?.id ?? null}
          peek={sheetPeek}
          monthTotal={total}
          monthCounts={monthCounts}
          isOpen={isSheetOpen}
          onOpenChange={setIsSheetOpen}
          onAdd={() => {
            setIsSheetOpen(true);
            requestAdd();
          }}>
          {list}
        </CalendarsSheet>
      )}
    </div>
  );
};

export default CalendarsWorkspace;
