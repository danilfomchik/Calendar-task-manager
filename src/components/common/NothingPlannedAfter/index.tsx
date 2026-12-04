import {cx} from '@/services/utils';

import {nothingPlannedAfterText} from './nothingPlannedAfterText';
import {TNothingPlannedAfterProps} from './types';

// A free day's closing line when no event follows it, on Home's Agenda panel and the Day board alike:
// "Nothing planned after 10 December."
const NothingPlannedAfter = ({date, className}: TNothingPlannedAfterProps) => (
  <p className={cx('text-para-s', className)}>{nothingPlannedAfterText(date)}</p>
);

export default NothingPlannedAfter;
