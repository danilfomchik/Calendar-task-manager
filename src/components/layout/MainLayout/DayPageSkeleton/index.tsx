import SkeletonLine from '@/components/ui/SkeletonLine';
import {
  DAY_BOARD_CONTAINER_CLASS,
  DAY_BOARD_MAIN_CLASS,
  DAY_BOARD_MAIN_SHUT_CLASS,
  DRAWER_OPEN_GRID_CLASS,
  DRAWER_SHUT_GRID_CLASS,
  HIDE_DETAILS_BAR_FRAME_CLASS,
} from '@/services/dayBoardLayoutClasses';
import {BOARD_CAP_CLASS, BOARD_FRAME_CLASS, BOARD_ITEM_CLASS} from '@/services/dayBoardRowClasses';
import {readDrawerOpen} from '@/services/dayDrawerPreference';
import {cx} from '@/services/utils';

// The Day page in outline while its chunk loads (first visit to a day route), as the live page lays it out: the Masthead's
// controls row and Week strip band at their real heights, then the Day board (same container and grid) with Quick add over the events board (count heading, one framed list of
// 62px rows, each a sunken cap and a title, in the same 48rem column), the drawer's compact Hide details bar, and the drawer's three
// blocks (or, when the drawer was left shut, its Show details rail alone from lg), in order (Weather, AI insight, Note; Coming up sits under the events), each a header row over a hairline. Below lg the blocks follow
// the events, and on phones Quick add is the sticky bottom bar. Every box sits where the real page puts it, so the page
// fills in place instead of shifting. Lives outside the lazy Day chunk, so it can show before that chunk arrives.

// Each drawer block's content is one bar at the loaded block's height (Note field 126, AI insight's caption line, three
// Coming up rows of 65, Weather's reading); every header is 41 tall from md (room for a 32px button)
const DRAWER_BLOCKS = [
  {key: 'weather', title: 'w-16', row: 'h-20.5'},
  {key: 'insight', title: 'w-24', row: 'h-5 w-3/4'},
  {key: 'note', title: 'w-12', row: 'h-14'},
];

const DayPageSkeleton = () => {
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
                <div className={cx('flex flex-col', BOARD_FRAME_CLASS)}>
                  {['w-48', 'w-36', 'w-56'].map(width => (
                    <div key={width} className={cx('flex h-15.5 items-stretch', BOARD_ITEM_CLASS)}>
                      <span className={BOARD_CAP_CLASS} />
                      <div className="flex items-center pl-3 md:pl-4">
                        <SkeletonLine className={cx('h-4', width)} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-col">
                  <div className="flex min-h-11 items-center border-b border-line pb-2 md:min-h-10.25">
                    <SkeletonLine className="h-3.5 w-24" />
                  </div>
                  <div className="pt-3">
                    <SkeletonLine className="h-48.75" />
                  </div>
                </div>
              </div>

              <div className="sticky bottom-0 z-20 order-last -mx-3 border-t border-line bg-surface-base px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden">
                <div className="flex h-12.5 items-center border border-line-strong bg-surface-sunken pl-3">
                  <SkeletonLine className="h-4 w-40" />
                  <span className="ml-auto h-12 w-12 border-l border-line" />
                </div>
              </div>
            </div>

            {!isOpen && (
              <div className="hidden w-10 flex-col items-center gap-2 self-stretch border border-line-strong py-2 lg:flex lg:self-start">
                <SkeletonLine className="size-4" />
                <SkeletonLine className="h-20 w-3" />
              </div>
            )}
            <div className={cx('flex min-w-0 flex-col gap-4 lg:w-80 xl:w-96 2xl:w-md', !isOpen && 'lg:hidden')}>
              <div className={cx(HIDE_DETAILS_BAR_FRAME_CLASS, 'hidden lg:flex')}>
                <SkeletonLine className="size-4" />
                <SkeletonLine className="h-3 w-20" />
              </div>
              <div className="flex flex-col gap-8 md:grid md:grid-cols-2 md:items-start md:gap-x-8 lg:flex lg:flex-col lg:items-stretch">
                {DRAWER_BLOCKS.map(({key, title, row}) => (
                  <div key={key} className="flex flex-col">
                    <div className="flex min-h-11 items-center border-b border-line pb-2 md:min-h-10.25">
                      <SkeletonLine className={cx('h-3.5', title)} />
                    </div>
                    <div className="flex flex-col gap-3 pt-3">
                      <SkeletonLine className={row} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DayPageSkeleton;
