import {ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';

import {useTransientFlag} from '@/hooks/useTransientFlag';
import {cx} from '@/services/utils';

import {DETAILS_DRAWER_CONTENT_ID, DETAIL_ORDER} from '../constants';
import {DETAIL_BLOCKS} from '../detailBlocks';
import {DRAWER_GAP} from '../drawerFolds';
import {TDetailKey} from '../types';
import {useDetailItems} from '../useDetailItems';
import {useDrawerFolding} from '../useDrawerFolding';
import {useStableKeys} from '../useStableKeys';
import DrawerSlot from './DrawerSlot';
import FoldedReading from './FoldedReading';
import HideDetailsBar from './HideDetailsBar';
import ShowDetailsRail from './ShowDetailsRail';
import {TDetailsDrawerProps} from './types';

// The board's padding above and below the drawer at lg (`pt-8`, `pb-10`), px: the drawer sticks at the top one and
// ends above the bottom one
const BOARD_PADDING = 32 + 40;

// How long after a toggle the drawer ignores the pointer, ms: a double-click's interval (about 500ms on macOS). The other
// form of the toggle, and on opening the blocks' own controls (Weather's Change, Retry), arrive where the pressed one
// was, so the second click of a double-click would otherwise land on them
const SETTLE_MS = 500;

// The Details drawer: Weather, Coming up, About this day and the Day note beside the events board. From lg it is a
// column as tall as the page body, stuck in view while the board scrolls; its
// blocks keep their own height from the top and it never scrolls itself: useDrawerFolding folds blocks (or cuts the one
// that matters) to fit. Its toggle closes it to a full-height rail: the content leaves first, then the column narrows
// (DayBoard animates the grid track) and the rail fades in; opening plays it back the other way. The content keeps its
// open width throughout, so nothing reflows or re-measures mid-move; the narrowing column clips it from the left like a
// curtain. Below lg the blocks follow the board in two columns and simply stay open. On a window so short that even
// folding cannot make it fit, it scrolls rather than clipping its last blocks.
const DetailsDrawer = ({date, isOpen, onToggle, isDrawerAvailable}: TDetailsDrawerProps) => {
  const drawerRef = useRef<HTMLElement>(null);
  const toggleRowRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLButtonElement>(null);
  const railRef = useRef<HTMLButtonElement>(null);
  const [height, setHeight] = useState<number | null>(null);

  const items = useDetailItems(date);
  const readings = useMemo(
    () =>
      Object.fromEntries(items.map(item => [item.key, <FoldedReading key={item.key} item={item} />])) as Record<
        TDetailKey,
        ReactNode
      >,
    [items],
  );
  // an empty note is a single "Add a note" line: nothing to fold
  const hasNote = items.some(item => item.key === 'note' && item.status === 'filled');
  const canFold = useMemo(() => ({weather: true, comingUp: true, aboutThisDay: true, note: hasNote}), [hasNote]);
  // a block with nothing worth its room (AI insight a Retry cannot fix now) starts folded to its one-word reading
  const quietKeys = useStableKeys(items.filter(item => item.isQuiet).map(item => item.key));

  // The plan holds while the drawer is shut (its content is hidden, not gone), so closing does not unfold blocks as the
  // content fades out and opening finds them already settled
  const {plan, isAnimated, reportSize, setAvailable, keep, toggle} = useDrawerFolding(date, {
    isEnabled: isDrawerAvailable,
    canFold,
    quietKeys,
  });

  // The room: the page body's scroller height less the board's padding, then less the toggle row for the blocks
  useLayoutEffect(() => {
    const scroller = drawerRef.current?.closest<HTMLElement>('[data-day-scroller]');

    if (!isDrawerAvailable || !scroller) {
      setHeight(null);
      setAvailable(null);

      return;
    }

    const measure = () => {
      const room = scroller.clientHeight - BOARD_PADDING;
      const toggleHeight = toggleRowRef.current?.offsetHeight ?? 0;

      setHeight(room);
      setAvailable(room - toggleHeight - DRAWER_GAP);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(scroller);

    return () => observer.disconnect();
  }, [isDrawerAvailable, setAvailable]);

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
      ref={drawerRef}
      aria-label="Day details"
      style={height !== null ? {height} : undefined}
      // just after a toggle the pointer passes through (keyboard focus still moves): see SETTLE_MS
      className={cx('relative min-w-0 lg:sticky lg:top-8', isSettling && 'pointer-events-none')}>
      {/* clips the content as the column narrows; the content stays pinned to the drawer's right edge */}
      <div className="lg:flex lg:h-full lg:justify-end lg:overflow-x-clip">
        <div
          className={cx(
            'flex flex-col gap-4 lg:h-full lg:w-80 lg:shrink-0 xl:w-96 2xl:w-md',
            // never sideways: the content's slide-in offset must not raise a horizontal scrollbar
            isShut ? 'lg:overflow-hidden' : 'lg:overflow-x-hidden lg:overflow-y-auto',
          )}>
          <div ref={toggleRowRef} className="hidden lg:flex lg:flex-col">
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
            {DETAIL_ORDER.map(key => {
              const Block = DETAIL_BLOCKS[key];

              return (
                <DrawerSlot
                  key={key}
                  blockKey={key}
                  isFoldable={isDrawerAvailable && canFold[key]}
                  isFolded={plan.folded.includes(key)}
                  isAnimated={isAnimated}
                  cutLimit={plan.cut?.key === key ? plan.cut.limit : null}
                  reading={readings[key] ?? ''}
                  onToggle={toggle}
                  onKeep={keep}
                  onMeasure={reportSize}>
                  {/* keyed by date: a day change starts each block afresh (an open Show all popover closes) */}
                  <Block key={date} date={date} />
                </DrawerSlot>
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
