import {cx} from '@/services/utils';

import EventSquaresRowItem from './EventSquaresRowItem';
import {TEventSquaresRowProps} from './types';

const MAX_SQUARES = 4;

// The phone day cell's Calendar mix as squares: one Event square per calendar with events that day, in the order given
// (the calendars' own, No calendar last), so a week reads as columns of comparable marks; a `+` follows when more
// calendars than MAX_SQUARES have events. Home's Month grid (EventSquaresList) and the Calendars page's phone grid.
const EventSquaresRow = ({squares, className}: TEventSquaresRowProps) => (
  <div className={cx('flex h-2 w-full items-center justify-center gap-1', className)}>
    {squares.slice(0, MAX_SQUARES).map(square => (
      <EventSquaresRowItem key={square.id} color={square.color} isDimmed={square.isDimmed} />
    ))}

    {squares.length > MAX_SQUARES && <span className="text-caption leading-none text-text-muted">+</span>}
  </div>
);

export default EventSquaresRow;
