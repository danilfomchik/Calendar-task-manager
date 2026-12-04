import {DETAIL_META} from '@/pages/Day/components/DayBoard/MobileDetails/constants';
import {NOTHING_COMING_UP_TEXT} from '@/pages/Day/components/DayBoard/constants';
import {DETAIL_BLOCKS} from '@/pages/Day/components/DayBoard/detailBlocks';

import {TSheetBlockProps} from './types';

// A block as the Details sheet stacks it: Coming up with nothing to show is one slim row, not an empty card. The rest
// are the shared blocks, the Day note among them (Home's note: no header, so it never folds and is always open).
const SheetBlock = ({date, item}: TSheetBlockProps) => {
  if (DETAIL_META[item.key].isSlimWhenEmpty && item.status === 'empty') {
    return (
      <section
        aria-label={DETAIL_META[item.key].label}
        className="flex min-h-11 items-center gap-2 border border-line-strong bg-surface-base px-3 text-para-s">
        <h2 className="text-caption font-semibold tracking-widest text-text">{DETAIL_META[item.key].label}</h2>
        <span aria-hidden className="text-text-faint">
          ·
        </span>
        <span className="truncate text-text-muted">{NOTHING_COMING_UP_TEXT}</span>
      </section>
    );
  }

  const Block = DETAIL_BLOCKS[item.key];

  return <Block date={date} />;
};

export default SheetBlock;
