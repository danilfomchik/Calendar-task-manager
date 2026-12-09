import {cx} from '@/services/utils';

import {TSheetHandleProps} from './types';

// The Sheet's grab handle: a 4px x 40px bar that toggles on tap and starts a drag. The visible strip is as tall as
// `className` says, but the hit area is always 44px, through the `before:` pseudo-element.
const SheetHandle = ({
  isOpen,
  onToggle,
  startDrag,
  guardClick,
  expandLabel,
  collapseLabel,
  className,
}: TSheetHandleProps) => (
  <button
    type="button"
    aria-expanded={isOpen}
    aria-label={isOpen ? collapseLabel : expandLabel}
    onPointerDown={startDrag}
    onClick={guardClick(onToggle)}
    className={cx(
      "group/handle relative z-10 flex w-full shrink-0 cursor-grab touch-none items-center justify-center before:absolute before:inset-x-0 before:h-11 before:content-['']",
      className,
    )}>
    <span
      aria-hidden
      className="h-1 w-10 bg-line-strong transition-colors group-hover/handle:bg-text-faint group-focus-visible/handle:bg-text-muted"
    />
  </button>
);

export default SheetHandle;
