import {cx} from '@/services/utils';

import {useDrawerSlot} from '../DrawerSlotContext';
import {TFoldBodyProps} from './types';

// A Details drawer block's body. It folds away under the header (a quick height change, instant under reduced motion).
// Outside a fold slot it is just the content.
const FoldBody = ({contentClassName, children}: TFoldBodyProps) => {
  const {isFolded, isAnimated, bodyId} = useDrawerSlot();

  return (
    <div
      id={bodyId || undefined}
      className={cx(
        'grid',
        isFolded ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]',
        isAnimated && 'transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none',
      )}>
      <div className="min-h-0 overflow-hidden" inert={isFolded ? '' : undefined}>
        <div className={contentClassName}>{children}</div>
      </div>
    </div>
  );
};

export default FoldBody;
