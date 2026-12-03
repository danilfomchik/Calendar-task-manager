import DetailIcon from '@/pages/Day/components/DayBoard/MobileDetails/DetailsSheet/DetailIcon';
import {DETAIL_META} from '@/pages/Day/components/DayBoard/MobileDetails/constants';

import {TJumpBarProps} from './types';

// The Details sheet strip while the stack is in view (the sheet open, or a grown peek previewing it): every block as an
// equal tab, its mark over its name, in the stack's order. No readings: the blocks right below already show them, so
// the strip only takes you to one. A tab unfolds its block and scrolls to it, as the lead and the chips do.
const JumpBar = ({items, blockId, onOpen}: TJumpBarProps) => (
  <ul aria-label="Day details" className="animate-fade-in flex min-w-0 flex-1">
    {items.map(item => (
      <li key={item.key} className="flex min-w-0 flex-1">
        <button
          type="button"
          data-opener={item.key}
          aria-label={`${DETAIL_META[item.key].label}: ${item.summary.long}`}
          aria-controls={blockId(item.key)}
          onClick={e => onOpen(item.key, e.currentTarget)}
          className="flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 px-1 text-text-muted transition-colors hover:bg-line hover:text-text focus-visible:-outline-offset-2 active:bg-line">
          <span className="flex h-5 items-center">
            <DetailIcon item={item} isMarkAlways />
          </span>
          <span className="max-w-full truncate text-caption">{DETAIL_META[item.key].label}</span>
        </button>
      </li>
    ))}
  </ul>
);

export default JumpBar;
