import {DETAIL_META} from '@/pages/Day/components/DayBoard/MobileDetails/constants';
import {cx} from '@/services/utils';

import {chipIcon} from '../../chipIcon';
import {TDetailChipProps} from './types';

// One block beside the lead: an icon over a word, full text colour when the block holds something and faint otherwise
// (no colour dots: green is kept for actions and selection). It opens the sheet at its block.
const DetailChip = ({item, controlsId, onOpen}: TDetailChipProps) => (
  <button
    type="button"
    aria-label={`${DETAIL_META[item.key].label}: ${item.summary.long}`}
    aria-controls={controlsId}
    onClick={e => onOpen(e.currentTarget)}
    className={cx(
      'flex min-w-13 cursor-pointer flex-col items-center justify-center gap-1 px-1.5 transition-colors hover:bg-line focus-visible:-outline-offset-2 active:bg-line',
      item.status === 'filled' ? 'text-text' : 'text-text-faint',
    )}>
    <span className="flex h-5 items-center">{chipIcon(item)}</span>
    <span className="max-w-16 truncate text-caption tabular-nums">{item.summary.short}</span>
  </button>
);

export default DetailChip;
