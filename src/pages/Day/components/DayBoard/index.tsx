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
import {TDayBoardProps} from './types';
import {useDrawerOpen} from './useDrawerOpen';

// The Day page body: Quick add and the events board beside the Details drawer (Weather, Coming up, the Holiday line and
// the Day note; a free day's board lists what is coming itself, so its drawer leaves Coming up out), which scrolls with the
// page, its blocks folded only by the user. From lg Quick add sticks to the top of the scroller, so it stays in reach
// on a busy day. The compact Hide details bar at the drawer's top right closes it to a slim Show details rail, which
// opens it again; the choice is remembered. Below lg the drawer blocks follow the board (two columns from md); on
// phones they are the Details sheet instead, which the Day page docks with Quick add at its foot, outside the scroller.
// The h1 is the date for the heading outline, since the Week strip's Viewed day carries it visually.
const DayBoard = ({date, isPhone}: TDayBoardProps) => {
  const {isOpen, toggleDrawer} = useDrawerOpen();
  // The drawer only closes from lg, where its toggle exists; below it the saved choice must not hide or disable it
  const isDrawerAvailable = useMediaQuery({size: 'lg', direction: 'from'});

  const isShut = isDrawerAvailable && !isOpen;

  // From lg Quick add and the events are one column at most 48rem wide, so rows never stretch into a long line.
  // Beside the open drawer it keeps to the left; with the drawer shut it centres in the room, keeping at least 6rem
  // clear on its right (only there: on a narrow room the left margin gives way first, so the column keeps its width).
  // That strip, above the rail, is where the Hide details bar was, so the pointer that pressed it never lands on Quick
  // add's add button. The margins move with the grid's tracks (same timing), and both end states keep
  // that spot clear, so it stays clear throughout. It runs the board's full height, so the sticky Quick add stays in
  // reach while the drawer beside it is scrolled past the events.
  const main = (
    <div
      className={cx(
        DAY_BOARD_MAIN_CLASS,
        'lg:self-stretch',
        'lg:transition-[margin] lg:duration-300 lg:ease-out-quart motion-reduce:lg:transition-none',
        isShut && cx(DAY_BOARD_MAIN_SHUT_CLASS, 'lg:delay-75 lg:duration-250'),
      )}>
      {!isPhone && <BoardQuickAdd key={date} date={date} />}
      <BoardEvents date={date} />
    </div>
  );

  return (
    <div className={DAY_BOARD_CONTAINER_CLASS}>
      <h1 className="sr-only">{formatDay(date)}</h1>
      <div
        className={cx(
          'flex flex-1 flex-col gap-4 md:gap-8 lg:grid lg:items-start',
          // The drawer's column opens and closes as one move with the board: both tracks are minmax() in both states
          // so the browser can interpolate them. Closing starts just after the drawer's content begins to fade, and is
          // quicker than opening.
          'lg:transition-[grid-template-columns,column-gap] lg:duration-300 lg:ease-out-quart motion-reduce:lg:transition-none',
          !isOpen ? cx(DRAWER_SHUT_GRID_CLASS, 'lg:delay-75 lg:duration-250') : DRAWER_OPEN_GRID_CLASS,
        )}>
        {main}
        {!isPhone && (
          <DetailsDrawer date={date} isOpen={isOpen} onToggle={toggleDrawer} isDrawerAvailable={isDrawerAvailable} />
        )}
      </div>
    </div>
  );
};

export default DayBoard;
