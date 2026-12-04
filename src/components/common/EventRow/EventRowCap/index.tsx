import {BOARD_BAR_CLASS, BOARD_CAP_CLASS} from '@/services/dayBoardRowClasses';
import {cx} from '@/services/utils';

import {TEventRowCapProps} from './types';

// The sunken cap at the left of an event row, like the Week strip's end caps: a figure or date over the calendar bar
// on its floor. Decorative: the row names itself.
const EventRowCap = ({className, barClassName, children}: TEventRowCapProps) => (
  <span aria-hidden className={cx(BOARD_CAP_CLASS, className)}>
    {children}
    <span className={cx(BOARD_BAR_CLASS, barClassName)} />
  </span>
);

export default EventRowCap;
