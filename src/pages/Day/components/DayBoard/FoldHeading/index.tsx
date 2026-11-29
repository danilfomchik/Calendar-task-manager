import {useId} from 'react';

import ArrowDown from '@/components/ui/icons/ArrowDown';
import {cx} from '@/services/utils';

import {useDrawerSlot} from '../DrawerSlotContext';
import {TFoldHeadingProps} from './types';

// A drawer block's heading. Where the block can fold, the whole name is its disclosure button (chevron first, so it
// never collides with the header's own control), and a folded block trades its detail for a one-line reading of what
// it holds. Elsewhere it is the plain heading.
const FoldHeading = ({title, meta, className, id}: TFoldHeadingProps) => {
  const {isFoldable, isFolded, onToggle, reading, bodyId} = useDrawerSlot();
  const detail = isFolded ? reading : meta;
  // the name never wraps or shrinks; a long reading gives way instead
  // the button is named by the title alone and described by the detail, so its name does not change as it folds
  const nameId = useId();
  const detailId = useId();
  const name = (
    <span id={nameId} className="flex shrink-0 items-center gap-2 whitespace-nowrap">
      {title}
    </span>
  );
  const detailNode = detail ? (
    <span id={detailId} className="min-w-0 truncate font-normal tracking-normal text-text-muted normal-case">
      {detail}
    </span>
  ) : null;

  if (!isFoldable) {
    return (
      <h2 id={id} className={cx('flex min-w-0 items-center gap-2', className)}>
        {name}
        {detailNode}
      </h2>
    );
  }

  return (
    <h2 id={id} className="flex min-w-0 flex-1">
      <button
        type="button"
        data-fold-toggle
        aria-expanded={!isFolded}
        aria-controls={bodyId}
        aria-labelledby={nameId}
        aria-describedby={detail ? detailId : undefined}
        onClick={onToggle}
        className={cx(
          "group relative flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left before:absolute before:-inset-y-2 before:inset-x-0 before:content-['']",
          className,
        )}>
        <ArrowDown
          aria-hidden
          size="size-3"
          strokeWidth={2.5}
          className={cx(
            'size-3 shrink-0 text-text-faint transition-[rotate,color] duration-200 ease-out group-hover:text-text motion-reduce:transition-none',
            isFolded && '-rotate-90',
          )}
        />
        {name}
        {detailNode}
      </button>
    </h2>
  );
};

export default FoldHeading;
