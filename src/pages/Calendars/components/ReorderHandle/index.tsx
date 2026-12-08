import {KeyboardEvent, useRef} from 'react';

import GripIcon from '@/components/ui/icons/GripIcon';
import {REORDER_HANDLE_ATTRIBUTE} from '@/pages/Calendars/constants';
import {cx} from '@/services/utils';

import {TReorderHandleProps} from './types';

// A row's drag handle, left of its swatch. Dragging it (mouse or touch) moves the calendar; with the handle focused,
// the Up and Down arrow keys move it one place. Focus stays on the handle as its row moves.
const ReorderHandle = ({name, reorder}: TReorderHandleProps) => {
  const handleRef = useRef<HTMLButtonElement>(null);
  const {position, total, hintId, handlers, moveBy, cancelDrag, isDragged, isDragging} = reorder;

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Escape' && isDragging) {
      e.preventDefault();
      cancelDrag();
      return;
    }

    const step = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    if (!step) return;

    e.preventDefault();
    moveBy(step);
    // the row's element is moved in the list, which can drop focus
    requestAnimationFrame(() => handleRef.current?.focus());
  };

  return (
    <button
      ref={handleRef}
      type="button"
      aria-label={`Reorder ${name}, position ${position} of ${total}`}
      aria-describedby={hintId}
      aria-keyshortcuts="ArrowUp ArrowDown"
      title="Drag to reorder"
      // the Calendars sheet's list leaves a press here to the reorder, never dragging the sheet
      {...{[REORDER_HANDLE_ATTRIBUTE]: ''}}
      onKeyDown={handleKeyDown}
      {...handlers}
      className={cx(
        // below md the 44px target keeps its size but the grip sits at its right edge, close to the dot it moves
        'relative flex h-11 w-11 shrink-0 cursor-grab touch-none items-center justify-end pr-1 md:justify-center md:pr-0 text-text-muted transition-colors select-none hover:text-text md:h-10 md:w-7 md:after:absolute md:after:inset-y-0 md:after:-inset-x-1 md:after:content-[""]',
        isDragged && 'cursor-grabbing text-text',
      )}>
      <GripIcon size="size-5" />
    </button>
  );
};

export default ReorderHandle;
