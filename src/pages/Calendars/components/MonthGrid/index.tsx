import moment from 'moment';
import {KeyboardEvent, MouseEvent, PointerEvent, useRef, useState} from 'react';
import {Link} from 'react-router';

import EventSquaresRow from '@/components/common/EventSquaresRow';
import PhoneMonthFrame from '@/components/common/PhoneMonthFrame';
import PhoneWeekdays from '@/components/common/PhoneWeekdays';
import {useMediaQuery} from '@/hooks/useMediaQuery';
import {useCalendarsMonth} from '@/pages/Calendars/CalendarsMonthContext';
import {formatDate, generateDatesArray, getDate, getTodayKey, getWeekDaysMin} from '@/services/dateUtils';
import {gridArrowSteps} from '@/services/gridKeyboard';
import {
  OUTSIDE_MONTH_HATCH_CLASS,
  PHONE_DAY_CELL_CLASS,
  calendarColorStyle,
  phoneDayNumeralClass,
} from '@/services/styles';
import {cx} from '@/services/utils';

import {TMonthGridProps} from './types';

// marks a day shows from lg before "+n": up to two rows of them, filled in reading order and sat on the cell's foot, so
// "+n" closes the last row right after the marks it counts
const MAX_MARKS = 6;

// A day too short for two rows of full-size marks (a 20px numeral, 14px marks, the gaps and 8px padding: 70px) draws
// them 10px with 2px gaps and 6px padding, which fit in 56px
// (written out whole: Tailwind finds classes only as literal strings)
const SHORT_DAY_MARK_CLASS = '[@container(max-height:70px)]:size-2.5';
const SHORT_DAY_GAP_CLASS = '[@container(max-height:70px)]:gap-0.5';
const SHORT_DAY_BODY_CLASS = '[@container(max-height:70px)]:gap-0.5 [@container(max-height:70px)]:p-1.5';

// From lg the weeks share the column's height, hairlines between the days
const WIDE_DAYS_GRID_CLASS = 'grid w-full flex-1 grid-cols-7 auto-rows-[minmax(3.5rem,1fr)] gap-px bg-line';

// Below lg, Home's phone grid: six weeks of 56px, taller up to 72px as the screen allows. The height is measured by the
// workspace (useSheetRoom: the screen under the hero less the Calendars sheet's header) and set on the grid's section
// as --week-height; the sheet's header grows into whatever is left, so the two meet and the page doesn't scroll.
const PHONE_DAYS_GRID_CLASS = 'grid w-full grid-cols-7 grid-rows-[repeat(6,var(--week-height,3.5rem))]';

// how far (px) a press may travel and still open its day: further, it was a swipe
const TAP_SLOP_PX = 8;

const DAYS_IN_WEEK = 7;

// Arrow keys move the roving focus by a day or a week; Home / End go to the start / end of the week
const ARROW_STEPS = gridArrowSteps(DAYS_IN_WEEK);
const ROW_EDGE_STEPS: Record<string, (index: number) => number> = {
  Home: i => i - (i % DAYS_IN_WEEK),
  End: i => i - (i % DAYS_IN_WEEK) + DAYS_IN_WEEK - 1,
};

const keyStep = (key: string): ((index: number) => number) | undefined =>
  key in ARROW_STEPS ? i => i + ARROW_STEPS[key] : ROW_EDGE_STEPS[key];

// The shown month as a full grid of six weeks, each day a link to its Day page. Below lg it is Home's phone grid, built
// from the same pieces (PhoneWeekdays, PhoneMonthFrame, the phone day and numeral classes, EventSquaresRow): unruled,
// each numeral centred over one square per calendar with events that day, and a horizontal swipe steps the month. From
// lg hairlines part the days, the numeral leads from the top left and each event has a square of its own. With a focus
// key, the focused calendar's squares are solid and the others hollow (from lg the focused ones are larger too). As the
// mini-calendar, the grid is one tab stop (roving tabindex): it sits on the day the arrow keys last reached in this
// month, else today, else the 1st; the arrows stay within the month.
const MonthGrid = ({monthKey, marksByDate, calendarsByDate, focusKey = null}: TMonthGridProps) => {
  const month = moment(`${monthKey}-01`);
  const dates = generateDatesArray(formatDate(month, 'YYYY'), formatDate(month, 'MMMM'));
  const todayKey = getTodayKey();
  const monthDates = dates.filter(date => getDate(date).isSame(month, 'month'));
  const isWide = useMediaQuery({size: 'lg', direction: 'from'});
  const {shift} = useCalendarsMonth();
  const [roving, setRoving] = useState<{date: string; monthKey: string} | null>(null);
  const tabStopDate =
    [roving?.monthKey === monthKey ? roving.date : null, todayKey].find(date => date && monthDates.includes(date)) ??
    monthDates[0];
  const dayLinks = useRef(new Map<string, HTMLAnchorElement>());
  // where the last press began, and whether it travelled: a swipe ends with a click on the day under it, which must not
  // open that day
  const pressStart = useRef<{x: number; y: number} | null>(null);
  const wasSwipe = useRef(false);

  const handlePointerDown = (e: PointerEvent) => {
    pressStart.current = {x: e.clientX, y: e.clientY};
    wasSwipe.current = false;
  };
  const handlePointerUp = (e: PointerEvent) => {
    const start = pressStart.current;
    wasSwipe.current = !!start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP_SLOP_PX;
  };
  const handleClickCapture = (e: MouseEvent) => {
    if (!wasSwipe.current) return;

    wasSwipe.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = keyStep(e.key);
    const index = dates.indexOf(tabStopDate);

    if (!step || index === -1) return;

    e.preventDefault();

    const next = dates[Math.min(Math.max(step(index), 0), dates.length - 1)];
    // a neighbouring month's day is not a stop: stay on the first or last day of this month
    const target = monthDates.includes(next)
      ? next
      : next < tabStopDate
        ? monthDates[0]
        : monthDates[monthDates.length - 1];

    setRoving({date: target, monthKey});
    dayLinks.current.get(target)?.focus();
  };

  const dayLinkProps = (date: string, isOtherMonth: boolean, eventCount: number) => ({
    ref: (link: HTMLAnchorElement | null) => {
      if (link) dayLinks.current.set(date, link);
      else dayLinks.current.delete(date);
    },
    to: `/day/${date}`,
    // a day of a neighbouring month shows no marks, so it doesn't claim to have no events
    'aria-label': `${formatDate(getDate(date), 'dddd D MMMM')}${
      isOtherMonth ? '' : `, ${eventCount ? `${eventCount} ${eventCount === 1 ? 'event' : 'events'}` : 'no events'}`
    }`,
    tabIndex: date === tabStopDate ? 0 : -1,
    onFocus: () => {
      if (!isOtherMonth && date !== tabStopDate) setRoving({date, monthKey});
    },
  });

  if (isWide) {
    const days = dates.map(date => {
      const isOtherMonth = !getDate(date).isSame(month, 'month');
      const marks = isOtherMonth ? [] : (marksByDate[date] ?? []);
      const shown = marks.slice(0, MAX_MARKS);
      const isToday = date === todayKey;

      return (
        <Link
          key={date}
          {...dayLinkProps(date, isOtherMonth, marks.length)}
          className={cx(
            // a size container: its marks never make its week taller than its share of the screen (they once did, by
            // up to 6px a week, so the page scrolled on desktop windows under about 860px tall); a short day draws them
            // smaller and closer instead (SHORT_DAY_*), so two rows still fit in the 56px a week keeps at least
            'group/day block overflow-hidden transition-colors @container-size focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action',
            // a neighbouring month's day wears Home's hairline hatch over the sunken fill
            isOtherMonth ? cx(OUTSIDE_MONTH_HATCH_CLASS, 'text-text-faint') : 'bg-surface-base hover:bg-surface-raised',
          )}>
          <span className={cx('flex size-full flex-col items-stretch justify-between gap-1 p-2', SHORT_DAY_BODY_CLASS)}>
            <span
              className={cx('flex h-5 min-w-6 items-center justify-center self-start px-0.5 text-para-s tabular-nums', {
                'bg-info text-info-ink': isToday,
                'font-bold text-text': !isToday && marks.length > 0,
                'text-text-muted': !isToday && !marks.length && !isOtherMonth,
              })}>
              {formatDate(getDate(date), 'D')}
            </span>

            <span aria-hidden className={cx('flex flex-wrap items-center justify-start gap-1', SHORT_DAY_GAP_CLASS)}>
              {shown.map(mark => {
                const isBack = focusKey !== null && mark.calendarKey !== focusKey;

                return (
                  <span
                    key={mark.id}
                    title={mark.title}
                    style={{
                      ...calendarColorStyle(mark.color),
                      ...(isBack && {
                        borderColor: 'color-mix(in srgb, var(--calendar-color), var(--color-text) 30%)',
                      }),
                    }}
                    className={cx(
                      'transition-[width,height] duration-100 motion-reduce:transition-none',
                      // the focused calendar: a larger solid square. Others step back by shape, not by fading: a hollow
                      // square in their own colour, lifted 30% toward the ink so the darkest (purple 2.8:1, maroon
                      // 3.2:1 raw) hold 3:1 on the dark surface
                      isBack ? 'size-3 border' : 'size-3.5 bg-(--calendar-color)',
                      SHORT_DAY_MARK_CLASS,
                    )}
                  />
                );
              })}
              {marks.length > MAX_MARKS && (
                <span
                  title={`${marks.length - MAX_MARKS} more ${marks.length - MAX_MARKS === 1 ? 'event' : 'events'}`}
                  className="text-caption leading-none text-text-muted tabular-nums">
                  +{marks.length - MAX_MARKS}
                </span>
              )}
            </span>
          </span>
        </Link>
      );
    });

    return (
      <div className="flex h-full flex-col" onKeyDown={handleKeyDown}>
        <div aria-hidden className="grid grid-cols-7">
          {getWeekDaysMin().map(weekday => (
            <span key={weekday} className="pb-2 text-center text-caption text-text-faint">
              {weekday}
            </span>
          ))}
        </div>
        <div className={WIDE_DAYS_GRID_CLASS}>{days}</div>
      </div>
    );
  }

  const days = dates.map(date => {
    const isOtherMonth = !getDate(date).isSame(month, 'month');
    const eventCount = isOtherMonth ? 0 : (marksByDate[date]?.length ?? 0);
    const squares = (isOtherMonth ? [] : (calendarsByDate[date] ?? [])).map(({id, color}) => ({
      id,
      color,
      isDimmed: focusKey !== null && id !== focusKey,
    }));

    return (
      <Link
        key={date}
        {...dayLinkProps(date, isOtherMonth, eventCount)}
        className={cx(
          PHONE_DAY_CELL_CLASS,
          'overflow-hidden transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action',
          {[OUTSIDE_MONTH_HATCH_CLASS]: isOtherMonth},
        )}>
        <span
          className={phoneDayNumeralClass({
            isToday: date === todayKey,
            isOutsideMonth: isOtherMonth,
            hasEvents: eventCount > 0,
          })}>
          {formatDate(getDate(date), 'D')}
        </span>
        <EventSquaresRow squares={squares} />
      </Link>
    );
  });

  return (
    <div className="flex flex-col" onKeyDown={handleKeyDown}>
      <PhoneWeekdays />
      <PhoneMonthFrame
        monthKey={monthKey}
        onSwipe={shift}
        gridClassName={PHONE_DAYS_GRID_CLASS}
        frameProps={{
          onPointerDownCapture: handlePointerDown,
          onPointerUpCapture: handlePointerUp,
          onClickCapture: handleClickCapture,
        }}>
        {days}
      </PhoneMonthFrame>
    </div>
  );
};

export default MonthGrid;
