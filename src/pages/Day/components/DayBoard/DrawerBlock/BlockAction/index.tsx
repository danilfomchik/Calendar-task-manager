import {HAIRLINE_CONTROL_BASE_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';

import {TBlockActionProps} from './types';

// The one control of a block's header band (Change, Cancel, Retry): a 32px hairline button on every width,
// so it sits inside the 44px band instead of filling it edge to edge. The 44px touch target on phones comes from the
// pseudo-element, which hangs 6px over the band's padding without adding height.
const BlockAction = ({children, onClick, isDisabled = false, label, autoFocus}: TBlockActionProps) => (
  <button
    type="button"
    autoFocus={autoFocus}
    aria-label={label}
    aria-disabled={isDisabled || undefined}
    onClick={isDisabled ? undefined : onClick}
    className={cx(
      HAIRLINE_CONTROL_BASE_CLASS,
      "relative inline-flex h-8 shrink-0 px-2.5 text-caption before:absolute before:-inset-x-1 before:-inset-y-1.5 before:content-[''] aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:hover:border-line-strong aria-disabled:hover:text-text-muted",
    )}>
    {children}
  </button>
);

export default BlockAction;
