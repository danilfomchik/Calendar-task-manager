import {HAIRLINE_CONTROL_BASE_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';

import {TBlockActionProps} from './types';

// The one control of a block's header band (Change, Cancel, Retry): a 32px hairline button on every width,
// so it sits inside the 44px band instead of filling it edge to edge. The touch target comes from the pseudo-element,
// which grows the hit area without adding height. It is placed from the padding box, inside the 1px border, so on
// touch (coarse pointers) 7px reaches 6px past the edge: the band's full 44px, nothing beyond it. A mouse keeps the
// smaller 42px area.
const BlockAction = ({children, onClick, isDisabled = false, label, autoFocus}: TBlockActionProps) => (
  <button
    type="button"
    autoFocus={autoFocus}
    aria-label={label}
    aria-disabled={isDisabled || undefined}
    onClick={isDisabled ? undefined : onClick}
    className={cx(
      HAIRLINE_CONTROL_BASE_CLASS,
      "relative inline-flex h-8 shrink-0 px-2.5 text-caption before:absolute before:-inset-x-1 before:-inset-y-1.5 before:content-[''] pointer-coarse:before:-inset-y-1.75 aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:hover:border-line-strong aria-disabled:hover:text-text-muted",
    )}>
    {children}
  </button>
);

export default BlockAction;
