import {BOARD_BAR_CLASS, BOARD_CAP_CLASS} from '@/services/dayBoardRowClasses';
import {cx} from '@/services/utils';

import {TBoardRowCapProps} from './types';

// The sunken cap at the left of a board row, like the Week strip's end caps: a figure or date over the calendar bar
// on its floor. Decorative: the row names itself.
const BoardRowCap = ({className, barClassName, children}: TBoardRowCapProps) => (
  <span aria-hidden className={cx(BOARD_CAP_CLASS, className)}>
    {children}
    <span className={cx(BOARD_BAR_CLASS, barClassName)} />
  </span>
);

export default BoardRowCap;
