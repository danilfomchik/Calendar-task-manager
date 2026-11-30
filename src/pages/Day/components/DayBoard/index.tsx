import {useMediaQuery} from '@/hooks/useMediaQuery';
import {formatDay} from '@/services/dateUtils';
import {
  DAY_BOARD_CONTAINER_CLASS,
  DAY_BOARD_MAIN_CLASS,
  DAY_BOARD_MAIN_SHUT_CLASS,
  DRAWER_OPEN_GRID_CLASS,
  DRAWER_SHUT_GRID_CLASS,
} from '@/services/dayBoardLayoutClasses';
import {cx} from '@/services/utils';

import BoardEvents from './BoardEvents';
import BoardQuickAdd from './BoardQuickAdd';
import DetailsDrawer from './DetailsDrawer';
import MobileDetails from './MobileDetails';
import {TDayBoardProps} from './types';
import {useDrawerOpen} from './useDrawerOpen';

// The Day page body: Quick add and the events board beside the Details drawer (Weather, Coming up, About this day and
// Note), which stays in view and folds its blocks to fit. The compact Hide details bar at the drawer's top right closes
// it to a slim Show details rail, which opens it again; the choice is remembered. Below lg the drawer blocks follow the
// board (two columns from md); on phones they are the Details sheet instead. The h1 is the date for the heading outline, since
// the Week strip's Viewed day carries it visually.
const DayBoard = ({date}: TDayBoardProps) => {
  const {isOpen, toggleDrawer} = useDrawerOpen();
  // The drawer only closes from lg, where its toggle exists; below it the saved choice must not hide or disable it
  const isDrawerAvailable = useMediaQuery({size: 'lg', direction: 'from'});
  // On phones the details are the Details sheet (MobileDetails) instead of blocks in the page's flow
  const isPhone = useMediaQuery({size: 'sm', direction: 'to'});

  const isShut = isDrawerAvailable && !isOpen;

  // From lg Quick add and the events are one column at most 48rem wide, so rows never stretch into a long line.
  // Beside the open drawer it keeps to the left; with the drawer shut it centres in the room, keeping at least 6rem
  // clear on its right (only there: on a narrow room the left margin gives way first, so the column keeps its width): above the rail, is where the Hide details bar was, so the pointer that pressed it never
  // lands on Quick add's add button. The margins move with the grid's tracks (same timing), and both end states keep
  // that spot clear, so it stays clear throughout.
  const main = (
    <div
      className={cx(
        DAY_BOARD_MAIN_CLASS,
        'lg:transition-[margin] lg:duration-300 lg:ease-out-quart motion-reduce:lg:transition-none',
        isShut && cx(DAY_BOARD_MAIN_SHUT_CLASS, 'lg:delay-75 lg:duration-250'),
      )}>
      <div className="max-md:contents">
        <BoardQuickAdd key={date} date={date} />
      </div>
      <BoardEvents date={date} isComingUpShown={!isPhone && !isShut} />
    </div>
  );

  return (
    <div className={DAY_BOARD_CONTAINER_CLASS}>
      <h1 className="sr-only">{formatDay(date)}</h1>
      <div
        className={cx(
          'flex flex-col gap-4 max-lg:flex-1 md:gap-8 lg:grid lg:items-start',
          // The drawer's column opens and closes as one move with the board: both tracks are minmax() in both states
          // so the browser can interpolate them. Closing starts just after the drawer's content begins to fade, and is
          // quicker than opening.
          'lg:transition-[grid-template-columns,column-gap] lg:duration-300 lg:ease-out-quart motion-reduce:lg:transition-none',
          !isOpen ? cx(DRAWER_SHUT_GRID_CLASS, 'lg:delay-75 lg:duration-250') : DRAWER_OPEN_GRID_CLASS,
        )}>
        {main}
        {isPhone ? (
          <MobileDetails date={date} />
        ) : (
          <DetailsDrawer date={date} isOpen={isOpen} onToggle={toggleDrawer} isDrawerAvailable={isDrawerAvailable} />
        )}
      </div>
    </div>
  );
};

export default DayBoard;
