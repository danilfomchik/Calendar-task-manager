import {EVENT_ROW_BAR_CLASS, EVENT_ROW_CAP_CLASS} from '@/services/eventRowClasses';
import {cx} from '@/services/utils';

import {TEventRowCapProps} from './types';

// The cap at the left of an event row: a figure or date over the calendar bar
// on its floor. Decorative: the row names itself.
const EventRowCap = ({className, barClassName, children}: TEventRowCapProps) => (
  <span aria-hidden className={cx(EVENT_ROW_CAP_CLASS, className)}>
    {children}
    <span className={cx(EVENT_ROW_BAR_CLASS, barClassName)} />
  </span>
);

export default EventRowCap;
