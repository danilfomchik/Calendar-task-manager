import {ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';

import {cx} from '@/services/utils';

import DrawerToggle from '../DrawerToggle';
import {DETAILS_DRAWER_CONTENT_ID, DETAIL_ORDER} from '../constants';
import {DETAIL_BLOCKS} from '../detailBlocks';
import {DRAWER_GAP} from '../drawerFolds';
import {TDetailKey} from '../types';
import {useDetailItems} from '../useDetailItems';
import {useDrawerFolding} from '../useDrawerFolding';
import DrawerSlot from './DrawerSlot';
import FoldedReading from './FoldedReading';
import {TDetailsDrawerProps} from './types';

// The board's padding above and below the drawer at lg (`pt-8`, `pb-10`), px: the drawer sticks at the top one and
// ends above the bottom one
const BOARD_PADDING = 32 + 40;

// The Details drawer: Weather, Coming up, About this day and the Day note beside the events board. From lg it is a
// column as tall as the page body, stuck in view while the board scrolls, set off from the board by a hairline; its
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

  // The plan holds while the drawer is shut (its content is hidden, not gone), so closing does not unfold blocks as the
  // content fades out and opening finds them already settled
  const {plan, isAnimated, reportSize, setAvailable, claim, toggle} = useDrawerFolding(
    date,
    isDrawerAvailable,
    canFold,
  );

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
  const toggleDrawer = () => {
    isToggling.current = true;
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
      className={cx(
        'relative min-w-0 lg:sticky lg:top-8',
        // the hairline down the middle of the gap to the board, there while the drawer is open
        "lg:before:pointer-events-none lg:before:absolute lg:before:inset-y-0 lg:before:-left-4 lg:before:w-px lg:before:bg-line lg:before:content-[''] xl:before:-left-6",
        'lg:before:transition-opacity lg:before:ease-out motion-reduce:lg:before:delay-0',
        isOpen
          ? 'lg:before:opacity-100 lg:before:delay-150 lg:before:duration-200'
          : 'lg:before:opacity-0 lg:before:duration-100',
      )}>
      {/* clips the content as the column narrows; the content stays pinned to the drawer's right edge */}
      <div className="lg:flex lg:h-full lg:justify-end lg:overflow-x-clip">
        <div
          className={cx(
            'flex flex-col gap-4 lg:h-full lg:w-80 lg:shrink-0 xl:w-96 2xl:w-md',
            // never sideways: the content's slide-in offset must not raise a horizontal scrollbar
            isShut ? 'lg:overflow-hidden' : 'lg:overflow-x-hidden lg:overflow-y-auto',
          )}>
          <div ref={toggleRowRef} className="hidden lg:flex lg:flex-col">
            <DrawerToggle variant="bar" isOpen={isOpen} onToggle={toggleDrawer} buttonRef={barRef} />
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
                  onClaim={claim}
                  onMeasure={reportSize}>
                  {/* keyed by date: a day change starts each block afresh (an open Show all popover closes) */}
                  <Block key={date} date={date} />
                </DrawerSlot>
              );
            })}
          </div>
        </div>
      </div>
      <DrawerToggle variant="rail" isOpen={isOpen} onToggle={toggleDrawer} buttonRef={railRef} />
    </aside>
  );
};

export default DetailsDrawer;
