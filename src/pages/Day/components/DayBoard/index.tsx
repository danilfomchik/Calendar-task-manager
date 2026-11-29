import {useMediaQuery} from '@/hooks/useMediaQuery';
import {formatDay} from '@/services/dateUtils';
import {cx} from '@/services/utils';

import BoardEvents from './BoardEvents';
import BoardQuickAdd from './BoardQuickAdd';
import DetailsDrawer from './DetailsDrawer';
import MobileDetails from './MobileDetails';
import {TDayBoardProps} from './types';
import {useDrawerOpen} from './useDrawerOpen';

// The Day page body: Quick add and the events board beside the Details drawer (Weather, Coming up, About this day and
// Note), which stays in view and folds its blocks to fit. The drawer's icon button, level with Quick add, opens and
// closes it and leaves a slim rail when shut; the choice is remembered. Below lg the drawer blocks follow the board
// (two columns from md); on phones they are the Bottom sheet instead. The h1 is the date for the heading outline, since
// the Week strip's Viewed day carries it visually.
const DayBoard = ({date}: TDayBoardProps) => {
  const {isOpen, toggleDrawer} = useDrawerOpen();
  // The drawer only closes from lg, where its toggle exists; below it the saved choice must not hide or disable it
  const isDrawerAvailable = useMediaQuery({size: 'lg', direction: 'from'});
  // On phones the details are a Bottom sheet (MobileDetails) instead of blocks in the page's flow
  const isPhone = useMediaQuery({size: 'sm', direction: 'to'});

  const main = (
    <div className={'flex min-w-0 flex-col gap-4 max-md:contents'}>
      <div className="max-md:contents">
        <BoardQuickAdd key={date} date={date} />
      </div>
      <BoardEvents date={date} />
    </div>
  );

  return (
    <div className="mx-auto flex min-h-full w-full max-w-384 flex-col px-3 pt-5 pb-0 md:px-8 md:pt-8 md:pb-10 xl:px-12">
      <h1 className="sr-only">{formatDay(date)}</h1>
      <div
        className={cx(
          'flex flex-col gap-4 max-lg:flex-1 md:gap-8 lg:grid lg:items-start',
          // The drawer's column opens and closes as one move with the board: both tracks are minmax() in both states
          // so the browser can interpolate them. Closing starts just after the drawer's content begins to fade, and is
          // quicker than opening.
          'lg:transition-[grid-template-columns,column-gap] lg:duration-300 lg:ease-out-quart motion-reduce:lg:transition-none',
          !isOpen
            ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,2.5rem)] lg:gap-x-4 lg:delay-75 lg:duration-250'
            : 'lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-x-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:gap-x-12 2xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]',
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
