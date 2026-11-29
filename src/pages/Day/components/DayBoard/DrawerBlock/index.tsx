import {useId} from 'react';

import {useDrawerSlot} from '../DrawerSlotContext';
import FoldBody from '../FoldBody';
import FoldHeading from '../FoldHeading';
import {TDrawerBlockProps} from './types';

// The one frame every block of the details drawer shares: a framed panel: a raised header band (name, a detail, a
// control), then the content. The header is one height for every block (a 32px button fits), so a control arriving
// later moves nothing. The frame and band separate the blocks from each other; they use neutral tokens only, so it
// stays calendar-agnostic. In the lg drawer the band also folds the block: folded, it is the whole block, with a
// reading in place of the detail and no control.
const DrawerBlock = ({title, meta, action, label, isBusy = false, children}: TDrawerBlockProps) => {
  const headingId = useId();
  const {isFolded} = useDrawerSlot();

  return (
    <section
      aria-label={label}
      aria-labelledby={label ? undefined : headingId}
      aria-busy={isBusy || undefined}
      className="flex flex-col border border-line-strong bg-surface-base">
      <div className="flex min-h-11 items-center justify-between gap-3 bg-surface-raised px-3 md:min-h-10.25">
        <FoldHeading
          id={headingId}
          title={title}
          meta={meta}
          className="text-caption font-semibold tracking-widest text-text"
        />
        {!isFolded && action}
      </div>
      {/* the band's hairline belongs to the body, so a folded block is closed by the frame alone */}
      <FoldBody
        title={title}
        label={label ?? (typeof title === 'string' ? title : 'Details')}
        contentClassName="flex flex-col gap-3 border-t border-line-strong p-3">
        {children}
      </FoldBody>
    </section>
  );
};

export default DrawerBlock;
