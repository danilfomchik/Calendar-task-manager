import {EVENT_ROW_BODY_CLASS} from '@/services/eventRowClasses';
import {cx} from '@/services/utils';

import {TEventRowTextProps} from './types';

// An event row's title over its faint caption line, both cut to one line
const EventRowText = ({title, caption, titleClassName = 'text-text', className, isDecorative}: TEventRowTextProps) => (
  <span aria-hidden={isDecorative || undefined} className={cx(EVENT_ROW_BODY_CLASS, className)}>
    <span className={cx('truncate text-h5', titleClassName)}>{title}</span>
    <span className="truncate text-caption text-text-faint">{caption}</span>
  </span>
);

export default EventRowText;
