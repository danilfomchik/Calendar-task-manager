import {BOARD_BODY_CLASS} from '@/services/dayBoardRowClasses';
import {cx} from '@/services/utils';

import {TBoardRowTextProps} from './types';

// A board row's title over its faint caption line, both cut to one line
const BoardRowText = ({title, caption, titleClassName = 'text-text', className, isDecorative}: TBoardRowTextProps) => (
  <span aria-hidden={isDecorative || undefined} className={cx(BOARD_BODY_CLASS, className)}>
    <span className={cx('truncate text-h5', titleClassName)}>{title}</span>
    <span className="truncate text-caption text-text-faint">{caption}</span>
  </span>
);

export default BoardRowText;
