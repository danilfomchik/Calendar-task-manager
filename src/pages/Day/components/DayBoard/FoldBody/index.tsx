import {useCallback, useRef, useState} from 'react';

import Popover from '@/components/common/Popover';
import {cx} from '@/services/utils';

import {useDrawerSlot} from '../DrawerSlotContext';
import {TFoldBodyProps} from './types';

// A Details drawer block's body. It folds away under the header (a quick height change, instant under reduced motion)
// and, when the drawer cannot fit it even with the other blocks folded, is cut short over a fade with Show all, which
// opens the whole body in a popover beside it. Outside the drawer it is just the content.
const FoldBody = ({
  title,
  label,
  contentClassName,
  canCut = true,
  popoverContent,
  onShowAllChange,
  children,
}: TFoldBodyProps) => {
  const {isFolded, isAnimated, bodyId, cutLimit, foldRef, contentRef} = useDrawerSlot();
  const [isShowingAll, setIsShowingAll] = useState(false);
  const showAllRef = useRef<HTMLButtonElement>(null);
  // where focus lands when the popover closes after Show all has gone (the body fits again)
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const setBodyRef = useCallback(
    (element: HTMLDivElement | null) => {
      bodyRef.current = element;
      foldRef(element);
    },
    [foldRef],
  );

  const isCut = canCut && cutLimit !== null;
  const setShowingAll = (value: boolean) => {
    setIsShowingAll(value);
    onShowAllChange?.(value);
  };

  return (
    <div
      ref={setBodyRef}
      id={bodyId || undefined}
      tabIndex={-1}
      className={cx(
        'grid focus-visible:outline-none!',
        isFolded ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]',
        isAnimated && 'transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none',
      )}>
      <div className="min-h-0 overflow-hidden" inert={isFolded ? '' : undefined}>
        <div className="relative overflow-hidden" style={isCut ? {maxHeight: cutLimit} : undefined}>
          <div ref={contentRef} className={contentClassName}>
            {children}
          </div>
          {isCut && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-surface-base to-transparent"
            />
          )}
        </div>
        {(isCut || isShowingAll) && (
          <div className="flex h-10 items-center px-3">
            <button
              ref={showAllRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={isShowingAll}
              onClick={() => setShowingAll(!isShowingAll)}
              className="cursor-pointer text-caption font-semibold text-action underline-offset-4 hover:underline">
              Show all
            </button>
          </div>
        )}
      </div>

      <Popover
        isOpen={isShowingAll}
        anchorRef={showAllRef}
        fallbackFocusRef={bodyRef}
        onClose={() => setShowingAll(false)}
        label={label}
        width={400}
        className="p-0">
        <div className="flex min-h-10 items-center border-b border-line-strong bg-surface-raised px-3">
          <p className="flex min-w-0 items-center gap-2 text-caption font-semibold tracking-widest text-text">
            {title}
          </p>
        </div>
        <div className="flex flex-col gap-3 p-3">{popoverContent ?? children}</div>
      </Popover>
    </div>
  );
};

export default FoldBody;
