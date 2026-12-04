import {useSelector} from 'react-redux';

import SkeletonLine from '@/components/ui/SkeletonLine';
import {selectAllEventsByDate} from '@/redux/events/selectors';
import {
  DAY_BOARD_CONTAINER_CLASS,
  DAY_BOARD_MAIN_CLASS,
  DAY_BOARD_MAIN_SHUT_CLASS,
  DRAWER_OPEN_GRID_CLASS,
  DRAWER_SHUT_GRID_CLASS,
  HIDE_DETAILS_BAR_FRAME_CLASS,
} from '@/services/dayBoardLayoutClasses';
import {readDrawerOpen} from '@/services/dayDrawerPreference';
import {SHEET_PEEK, SHEET_PEEK_PARTS} from '@/services/detailsSheetPeek';
import {EVENT_ROW_CAP_CLASS, EVENT_ROW_FRAME_CLASS, EVENT_ROW_ITEM_CLASS} from '@/services/eventRowClasses';
import {cx} from '@/services/utils';

import {TDayPageSkeletonProps} from './types';

// The Day page in outline while its chunk loads (first visit to a day route), as the live page lays it out: the
// Masthead's controls row and Week strip band at their real heights, then the Day board (same container and grid) with
// Quick add over the events board (count heading, one framed list of 62px rows, each a sunken cap and a title, in the
// same 48rem column), the drawer's compact Hide details bar, and the drawer's blocks in order (Weather, Coming up,
// Note), each but Note a header row over a hairline (or, when the drawer was left shut, its Show details rail alone
// from lg); the Holiday line is left out, as most days have none and the live drawer then shows none. From md to lg the blocks follow the events in two columns. On phones the blocks are the Details sheet
// instead: its collapsed strip and Quick add are the page's foot, below the scroller. Every box sits where the real page
// puts it, so the page fills in place instead of shifting. Lives outside the lazy Day chunk, so it can show before that
// chunk arrives.

// Each drawer block's content is one bar at the loaded block's height (the Day note's "Add a note" line, three Coming
// up rows of 65, Weather's reading); every header is 41 tall from md (room for a 32px button).
// The Day note has no header (title null)
const DRAWER_BLOCKS = [
  {key: 'weather', title: 'w-16', row: 'h-20.5'},
  // only on a day with events, as the live drawer leaves it out on a free day
  {key: 'comingUp', title: 'w-20', row: 'h-48.75', isOnBusyDayOnly: true},
  {key: 'note', title: null, row: 'h-7'},
];

const DayPageSkeleton = ({date}: TDayPageSkeletonProps) => {
  // a day without events lays its drawer out without Coming up (the events are stored before the Day chunk loads)
  const hasEvents = Boolean(useSelector(selectAllEventsByDate)[date ?? '']?.length);
  // the drawer as the page will open it, so a drawer left shut does not jump from open to shut on load
  const isOpen = readDrawerOpen();

  return (
    <div role="status" aria-busy className="flex h-full flex-col">
      <span className="sr-only">Loading day</span>
      <div aria-hidden className="flex h-16 shrink-0 items-center border-b border-line px-3 md:h-18 md:px-6">
        <SkeletonLine className="h-9 w-40 md:h-10 md:w-44" />
        <SkeletonLine className="ml-auto h-9 w-18 md:h-10 md:w-20" />
      </div>
      <div aria-hidden className="h-28 shrink-0 border-b border-line-strong" />

      <div aria-hidden className="min-h-0 flex-1 overflow-hidden pointer-fine:scrollbar-gutter-stable">
        <div className={DAY_BOARD_CONTAINER_CLASS}>
          <div
            className={cx(
              'flex flex-col gap-8 lg:grid lg:items-start',
              isOpen ? DRAWER_OPEN_GRID_CLASS : DRAWER_SHUT_GRID_CLASS,
            )}>
            <div className={cx(DAY_BOARD_MAIN_CLASS, !isOpen && DAY_BOARD_MAIN_SHUT_CLASS)}>
              <div className="hidden h-12.5 items-stretch gap-3 md:flex">
                <div className="flex min-w-0 flex-1 items-center border border-line-strong bg-surface-sunken px-3">
                  <SkeletonLine className="h-4 w-48" />
                </div>
              </div>

              <div className="flex flex-col">
                <div className="flex h-10.5 items-end pb-3">
                  <SkeletonLine className="h-7 w-28" />
                </div>
                <div className={cx('flex flex-col', EVENT_ROW_FRAME_CLASS)}>
                  {['w-48', 'w-36', 'w-56'].map(width => (
                    <div key={width} className={cx('flex h-15.5 items-stretch', EVENT_ROW_ITEM_CLASS)}>
                      <span className={EVENT_ROW_CAP_CLASS} />
                      <div className="flex items-center pl-3 md:pl-4">
                        <SkeletonLine className={cx('h-4', width)} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {!isOpen && (
              <div className="hidden w-10 flex-col items-center gap-2 self-stretch border border-line-strong py-2 lg:flex lg:self-start">
                <SkeletonLine className="size-4" />
                <SkeletonLine className="h-20 w-3" />
              </div>
            )}
            <div
              className={cx(
                'flex min-w-0 flex-col gap-4 max-md:hidden lg:w-80 xl:w-96 2xl:w-md',
                !isOpen && 'lg:hidden',
              )}>
              <div className={cx(HIDE_DETAILS_BAR_FRAME_CLASS, 'hidden lg:flex')}>
                <SkeletonLine className="size-4" />
                <SkeletonLine className="h-3 w-20" />
              </div>
              <div className="flex flex-col gap-8 md:grid md:grid-cols-2 md:items-start md:gap-x-8 lg:flex lg:flex-col lg:items-stretch">
                {DRAWER_BLOCKS.filter(block => hasEvents || !block.isOnBusyDayOnly).map(({key, title, row}) => (
                  <div key={key} className="flex flex-col">
                    {title && (
                      <div className="flex min-h-11 items-center border-b border-line pb-2 md:min-h-10.25">
                        <SkeletonLine className={cx('h-3.5', title)} />
                      </div>
                    )}
                    <div className={cx('flex flex-col gap-3', title && 'pt-3')}>
                      <SkeletonLine className={row} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* the Details sheet's collapsed header on phones, SHEET_PEEK tall: the grab handle band over the strip of the
          lead block and the chips, then, with AI insights on, the Holiday line's reserved band, left blank as most
          days have no holiday */}
      <div
        aria-hidden
        style={{height: SHEET_PEEK}}
        className="flex shrink-0 flex-col border-t border-line-strong bg-surface-overlay md:hidden">
        <div style={{height: SHEET_PEEK_PARTS.handle}} className="flex shrink-0 items-center justify-center">
          <span className="h-1 w-10 bg-line-strong" />
        </div>
        {/* Quick add's top hairline rules it off below, as on the live page */}
        <div className="flex min-h-0 flex-1 items-stretch">
          <div className="flex flex-1 flex-col justify-center gap-1 pr-3 pl-4">
            <SkeletonLine className="h-3 w-12" />
            <SkeletonLine className="h-6 w-32" />
          </div>
          <div className="w-39 border-l border-line-strong/70" />
        </div>
        <div style={{height: SHEET_PEEK_PARTS.holidayLine}} className="shrink-0" />
      </div>

      <div
        aria-hidden
        className="shrink-0 border-t border-line bg-surface-raised px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="flex h-12.5 items-center border border-line-strong bg-surface-sunken pl-3">
          <SkeletonLine className="h-4 w-40" />
          <span className="ml-auto h-12 w-12 border-l border-line" />
        </div>
      </div>
    </div>
  );
};

export default DayPageSkeleton;
