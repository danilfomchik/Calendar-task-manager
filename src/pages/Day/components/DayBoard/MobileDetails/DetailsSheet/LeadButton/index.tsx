import {DETAIL_META} from '@/pages/Day/components/DayBoard/MobileDetails/constants';

import BigReading from './BigReading';
import {TLeadButtonProps} from './types';

// The Details sheet strip's lead block: the day's most useful block as a caption over a large reading, taking the
// strip's room. It opens the sheet at that block.
const LeadButton = ({item, controlsId, onOpen}: TLeadButtonProps) => (
  <button
    type="button"
    data-opener={item.key}
    aria-label={`${DETAIL_META[item.key].label}: ${item.summary.long}`}
    aria-controls={controlsId}
    onClick={e => onOpen(e.currentTarget)}
    className="flex min-w-0 flex-1 cursor-pointer flex-col justify-center gap-1 pr-3 pl-4 text-left transition-colors hover:bg-line focus-visible:-outline-offset-2 active:bg-line">
    <span className="text-caption font-semibold tracking-widest text-text">{DETAIL_META[item.key].leadLabel}</span>
    <span className="flex h-7 min-w-0 items-center gap-2">
      <BigReading item={item} />
    </span>
  </button>
);

export default LeadButton;
