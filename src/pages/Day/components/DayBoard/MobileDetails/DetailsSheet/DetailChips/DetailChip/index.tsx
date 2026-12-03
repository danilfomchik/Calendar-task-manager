import DetailIcon from '@/pages/Day/components/DayBoard/MobileDetails/DetailsSheet/DetailIcon';
import {DETAIL_META} from '@/pages/Day/components/DayBoard/MobileDetails/constants';
import {cx} from '@/services/utils';

import {TDetailChipProps} from './types';

// One block beside the lead: an icon over a word, full text colour when the block holds something and faint otherwise
// (no colour dots: green is kept for actions and selection). While its block loads, a pulsing bar stands in for the word,
// as the lead's reading does (the button's name says "Loading"). It opens the sheet at its block.
const DetailChip = ({item, controlsId, onOpen}: TDetailChipProps) => (
  <button
    type="button"
    data-opener={item.key}
    aria-label={`${DETAIL_META[item.key].label}: ${item.summary.long}`}
    aria-controls={controlsId}
    onClick={e => onOpen(e.currentTarget)}
    className={cx(
      'flex min-w-13 cursor-pointer flex-col items-center justify-center gap-1 px-1.5 transition-colors hover:bg-line focus-visible:-outline-offset-2 active:bg-line',
      item.status === 'filled' ? 'text-text' : 'text-text-faint',
    )}>
    <span className="flex h-5 items-center">
      <DetailIcon item={item} />
    </span>
    {item.status === 'loading' ? (
      // caption height (16px line), so the chip does not change height when the word arrives
      <span aria-hidden className="flex h-4 items-center">
        <span className="h-2 w-10 animate-pulse bg-line progress-pulse" />
      </span>
    ) : (
      <span className="max-w-16 truncate text-caption tabular-nums">{item.summary.short}</span>
    )}
  </button>
);

export default DetailChip;
