import {ComponentType, useLayoutEffect, useMemo, useRef, useState} from 'react';

import {TDateKey} from '@/services/dateUtils';
import {cx} from '@/services/utils';

import AIInsightNotice from '../AIInsightNotice';
import ComingUp from '../ComingUp';
import DrawerToggle from '../DrawerToggle';
import {TDetailKey} from '../MobileDetails/types';
import {useDetailItems} from '../MobileDetails/useDetailItems';
import NoteSection from '../NoteSection';
import Weather from '../Weather';
import {DRAWER_GAP} from '../drawerFolds';
import {useDrawerFolding} from '../useDrawerFolding';
import DrawerSlot from './DrawerSlot';
import {TDetailsDrawerProps} from './types';

// The board's padding above and below the drawer at lg (`pt-8`, `pb-10`), px: the drawer sticks at the top one and
// ends above the bottom one
const BOARD_PADDING = 32 + 40;

const BLOCKS: {key: TDetailKey; Block: ComponentType<{date: TDateKey}>}[] = [
  {key: 'weather', Block: Weather},
  {key: 'coming', Block: ComingUp},
  {key: 'about', Block: AIInsightNotice},
  {key: 'note', Block: NoteSection},
];

// The Details drawer: Weather, Coming up, About this day and the Day note beside the events board. From lg it stays in
// view while the board scrolls and never scrolls itself: it is capped at the page body's height, and useDrawerFolding
// folds blocks (or cuts the one that matters) to fit. Its toggle closes it to a slim rail; below lg the blocks follow
// the board in two columns and simply stay open.
const DetailsDrawer = ({date, isOpen, onToggle, isDrawerAvailable}: TDetailsDrawerProps) => {
  const asideRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState<number | null>(null);

  const items = useDetailItems(date);
  const readings = useMemo(
    () => Object.fromEntries(items.map(item => [item.key, item.summary.long])) as Record<TDetailKey, string>,
    [items],
  );
  // an empty note is a single "Add a note" line: nothing to fold
  const hasNote = items.some(item => item.key === 'note' && item.status === 'filled');
  const canFold = useMemo(() => ({weather: true, coming: true, about: true, note: hasNote}), [hasNote]);

  const isFolding = isDrawerAvailable && isOpen;
  const {plan, isAnimated, reportSize, setAvailable, touch, toggle} = useDrawerFolding(isFolding, canFold);

  // The room: the page body's scroller height less the board's padding, then less the toggle row for the blocks
  useLayoutEffect(() => {
    const aside = asideRef.current;
    const scroller = aside?.closest<HTMLElement>('[data-day-scroller]');

    if (!isDrawerAvailable || !scroller) {
      setMaxHeight(null);
      setAvailable(null);

      return;
    }

    const measure = () => {
      const height = scroller.clientHeight - BOARD_PADDING;
      const toggleHeight = toggleRef.current?.offsetHeight ?? 0;

      setMaxHeight(height);
      setAvailable(height - toggleHeight - DRAWER_GAP);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(scroller);

    return () => observer.disconnect();
  }, [isDrawerAvailable, setAvailable]);

  const isShut = isDrawerAvailable && !isOpen;

  return (
    <aside
      ref={asideRef}
      id="day-aside"
      aria-label="Day details"
      style={maxHeight !== null ? {maxHeight} : undefined}
      className="min-w-0 lg:sticky lg:top-8 lg:overflow-hidden">
      <div className="flex flex-col gap-4 lg:w-80 xl:w-96 2xl:w-md">
        <div ref={toggleRef} className="hidden lg:flex lg:flex-col">
          <DrawerToggle isOpen={isOpen} onToggle={onToggle} />
        </div>
        <div
          id="day-aside-content"
          inert={isShut ? '' : undefined}
          className={cx(
            'flex flex-col gap-4 md:grid md:grid-cols-2 md:items-start lg:flex lg:flex-col lg:items-stretch',
            'lg:transition-[opacity,translate,visibility] lg:duration-300 lg:ease-out motion-reduce:lg:transition-none',
            !isOpen && 'lg:invisible lg:translate-x-4 lg:opacity-0',
          )}>
          {BLOCKS.map(({key, Block}) => (
            <DrawerSlot
              key={key}
              blockKey={key}
              isFoldable={isFolding && canFold[key]}
              isFolded={plan.folded.includes(key)}
              isAnimated={isAnimated}
              cutLimit={plan.cut?.key === key ? plan.cut.limit : null}
              reading={readings[key] ?? ''}
              onToggle={toggle}
              onTouch={touch}
              onMeasure={reportSize}>
              {/* keyed by date: a day change starts each block afresh (an open Show all popover closes) */}
              <Block key={date} date={date} />
            </DrawerSlot>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default DetailsDrawer;
