import {Fragment, ReactNode, useEffect, useMemo, useRef} from 'react';

import HolidayLine from '@/components/common/HolidayLine';
import {useTransientFlag} from '@/hooks/useTransientFlag';
import {focusFirstControl} from '@/services/dom';
import {cx} from '@/services/utils';

import {DETAILS_DRAWER_CONTENT_ID, DETAIL_META, DETAIL_ORDER, HOLIDAY_LINE_BEFORE} from '../constants';
import {DETAIL_BLOCKS} from '../detailBlocks';
import {TDetailKey} from '../types';
import {useDetailItems} from '../useDetailItems';
import {useDrawerFolding} from '../useDrawerFolding';
import DrawerSlot from './DrawerSlot';
import FoldedReading from './FoldedReading';
import HideDetailsBar from './HideDetailsBar';
import ShowDetailsRail from './ShowDetailsRail';
import {TDetailsDrawerProps} from './types';

// How long after a toggle the drawer ignores the pointer, ms: a double-click's interval (about 500ms on macOS). The other
// form of the toggle, and on opening the blocks' own controls (Weather's Change, Retry), arrive where the pressed one
// was, so the second click of a double-click would otherwise land on them
const SETTLE_MS = 500;

// The Details drawer: Weather, Coming up (not on a free day, whose board lists the upcoming days), the Holiday line and
// the Day note beside the events board. From lg it is a column that scrolls with the page (not sticky: a busy day's
// board and the drawer read as one page), its blocks at their natural height. The user can fold Weather and Coming up
// to their header (useDrawerFolding); nothing folds by itself, and the Holiday line and the Day note never fold. The
// Holiday line (Home's, without reserved space) is absent on a day with no holiday, leaving no gap. Its toggle closes it to a
// rail as tall as the board: the content leaves first, then the column narrows (DayBoard animates the grid track) and the rail fades in;
// opening plays it back the other way. The content keeps its open width throughout, so nothing reflows mid-move; the
// narrowing column clips it from the left like a curtain. Shut, the content leaves the flow (absolute, clipped to the
// rail), so the hidden blocks do not keep the page tall. Below lg the blocks follow the board in two columns and simply
// stay open.
const DetailsDrawer = ({date, isOpen, onToggle, isDrawerAvailable}: TDetailsDrawerProps) => {
  const barRef = useRef<HTMLButtonElement>(null);
  const railRef = useRef<HTMLButtonElement>(null);
  // the block below the Holiday line, which takes focus when the line goes away under it
  const belowLineRef = useRef<HTMLDivElement>(null);

  const items = useDetailItems(date);
  const readings = useMemo(
    () =>
      Object.fromEntries(items.map(item => [item.key, <FoldedReading key={item.key} item={item} />])) as Record<
        TDetailKey,
        ReactNode
      >,
    [items],
  );
  // Coming up leaves the drawer on a free day, where the board lists the upcoming days itself; the other blocks decide
  // for themselves (Weather renders nothing when the day has no forecast range)
  const isComingUpShown = Boolean(items.find(item => item.key === 'comingUp')?.isShown);
  const keys = useMemo(() => DETAIL_ORDER.filter(key => key !== 'comingUp' || isComingUpShown), [isComingUpShown]);

  // The folds hold while the drawer is shut (its content is hidden, not gone), so opening finds them as they were
  const {folded, isAnimated, toggle} = useDrawerFolding({isEnabled: isDrawerAvailable});

  // A focused Retry that finds no holiday takes the line away: focus moves on to the block below it, next in reading order
  const focusBelowLine = () => focusFirstControl(belowLineRef.current);

  // The pressed toggle turns inert as the other form takes its place, so focus follows to that one instead of
  // dropping to the page
  const isToggling = useRef(false);
  // the settle window after a toggle; each toggle restarts it
  const [isSettling, startSettling] = useTransientFlag(SETTLE_MS);
  const toggleDrawer = () => {
    isToggling.current = true;
    startSettling();
    onToggle();
  };
  useEffect(() => {
    if (!isToggling.current) return;

    isToggling.current = false;
    (isOpen ? barRef : railRef).current?.focus({preventScroll: true});
  }, [isOpen]);

  const isShut = isDrawerAvailable && !isOpen;

  return (
    <aside
      aria-label="Day details"
      // as tall as the board, so the shut rail runs its full height; just after a toggle the pointer passes through
      // (keyboard focus still moves): see SETTLE_MS
      className={cx('relative min-w-0 lg:self-stretch', isSettling && 'pointer-events-none')}>
      {/* clips the content as the column narrows (never sideways: the slide-in offset must not raise a horizontal
          scrollbar); the content stays pinned to the drawer's right edge. Shut, it also clips the out-of-flow content
          to the rail's height */}
      <div
        className={cx(
          'lg:relative lg:flex lg:h-full lg:justify-end',
          isShut ? 'lg:overflow-clip' : 'lg:overflow-x-clip',
        )}>
        <div
          className={cx(
            'flex flex-col gap-4 lg:w-80 lg:shrink-0 xl:w-96 2xl:w-md',
            isShut && 'lg:absolute lg:top-0 lg:right-0',
          )}>
          <div className="hidden lg:flex lg:flex-col">
            <HideDetailsBar isOpen={isOpen} onToggle={toggleDrawer} buttonRef={barRef} />
          </div>
          <div
            id={DETAILS_DRAWER_CONTENT_ID}
            inert={isShut ? '' : undefined}
            className={cx(
              'flex flex-col gap-4 md:grid md:grid-cols-2 md:items-start lg:flex lg:flex-col lg:items-stretch',
              // leaving is quick and goes first; arriving waits until the column has mostly opened
              'lg:transition-[opacity,translate,visibility] lg:ease-out motion-reduce:lg:translate-x-0 motion-reduce:lg:delay-0',
              isOpen
                ? 'lg:delay-150 lg:duration-200'
                : 'lg:invisible lg:translate-x-4 lg:opacity-0 lg:duration-100 motion-reduce:lg:duration-0',
            )}>
            {keys.map(key => {
              const Block = DETAIL_BLOCKS[key];
              const {canFold} = DETAIL_META[key];

              const slot = (
                <DrawerSlot
                  key={key}
                  blockKey={key}
                  isFoldable={isDrawerAvailable && canFold}
                  isFolded={folded.includes(key)}
                  isAnimated={isAnimated}
                  reading={readings[key] ?? ''}
                  onToggle={toggle}>
                  {/* keyed by date: a day change starts each block afresh */}
                  <Block key={date} date={date} />
                </DrawerSlot>
              );

              if (key !== HOLIDAY_LINE_BEFORE) return slot;

              // The Holiday line: a plain row, never folded, rendering nothing (so no gap) on a day with no holiday or
              // with AI off. Across both columns from md to lg, as the board's header line. The block below it is
              // wrapped only to hold the ref (`contents`, so the wrapper has no box in the layout)
              return (
                <Fragment key={key}>
                  <HolidayLine date={date} onEmptied={focusBelowLine} className="md:col-span-2" />
                  <div ref={belowLineRef} className="contents">
                    {slot}
                  </div>
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>
      <ShowDetailsRail isOpen={isOpen} onToggle={toggleDrawer} buttonRef={railRef} />
    </aside>
  );
};

export default DetailsDrawer;
