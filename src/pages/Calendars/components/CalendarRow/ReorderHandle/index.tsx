import {KeyboardEvent, useRef} from 'react';

import GripIcon from '@/components/ui/icons/GripIcon';
import {cx} from '@/services/utils';

import {TReorderHandleProps} from './types';

// A row's drag handle, left of its swatch. Dragging it (mouse or touch) moves the calendar; with the handle focused,
// the Up and Down arrow keys move it one place. Focus stays on the handle as its row moves.
const ReorderHandle = ({name, reorder}: TReorderHandleProps) => {
  const handleRef = useRef<HTMLButtonElement>(null);
  const {position, total, hintId, handlers, moveBy, isDragged} = reorder;

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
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
      onKeyDown={handleKeyDown}
      {...handlers}
      className={cx(
        'flex h-11 w-11 shrink-0 cursor-grab touch-none items-center justify-center text-text-faint transition-colors select-none hover:text-text md:h-9 md:w-7',
        isDragged && 'cursor-grabbing text-text',
      )}>
      <GripIcon size="size-4" />
    </button>
  );
};

export default ReorderHandle;
