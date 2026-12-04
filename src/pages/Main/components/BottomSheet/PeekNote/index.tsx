import {motion, useTransform} from 'motion/react';
import {useEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import {useSelector} from 'react-redux';

import DayNote from '@/components/common/DayNote';
import Popover from '@/components/common/Popover';
import NoteIcon from '@/components/ui/icons/NoteIcon';
import {selectDayNote} from '@/redux/dayNotes/selectors';
import {inertProps} from '@/services/dom';
import {cx} from '@/services/utils';

import {PEEK_NOTE_FADE_END, PEEK_NOTE_INSET, PEEK_NOTE_MIN_PEEK, PEEK_NOTE_SIZE} from '../constants';
import {TPeekNoteProps} from './types';

const POPOVER_ID = 'peek-day-note';

// The Day note while the Bottom sheet is collapsed: a small button fixed in the bottom right corner of the peek, with
// a dot once the date has a note. It opens the same Day note row in a popover, so the note can be read and written
// without expanding the sheet. Open, the sheet shows its pinned Day note instead, so the button fades out with the
// sheet's progress (and is inert, so it is out of Tab order) and the popover closes.
const PeekNote = ({date, isOpen, progress, peek}: TPeekNoteProps) => {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hasNote = !!useSelector(selectDayNote(date))?.trim();
  const opacity = useTransform(progress, [0, PEEK_NOTE_FADE_END], [1, 0]);

  // the note on show belongs to the date and to the collapsed sheet
  useEffect(() => {
    setIsPopoverOpen(false);
  }, [date, isOpen]);

  // Opening puts the caret in the note. The popover (and its field) is rendered and placed synchronously, so the focus
  // call is still inside the tap, which a phone needs to bring up its keyboard
  const toggle = () => {
    if (isPopoverOpen) {
      setIsPopoverOpen(false);
      return;
    }

    flushSync(() => setIsPopoverOpen(true));
    document.getElementById(POPOVER_ID)?.querySelector('textarea')?.focus({preventScroll: true});
  };

  // a short phone's peek has no room for the button: the note is still in the expanded sheet
  if (peek < PEEK_NOTE_MIN_PEEK) return null;

  return (
    <>
      <motion.button
        ref={buttonRef}
        type="button"
        {...inertProps(isOpen)}
        aria-label="Day note"
        aria-haspopup="dialog"
        aria-controls={isPopoverOpen ? POPOVER_ID : undefined}
        aria-expanded={isPopoverOpen}
        title="Day note"
        onClick={toggle}
        style={{
          opacity,
          top: peek - PEEK_NOTE_SIZE - PEEK_NOTE_INSET,
          right: PEEK_NOTE_INSET,
          width: PEEK_NOTE_SIZE,
          height: PEEK_NOTE_SIZE,
        }}
        className={cx(
          'absolute z-2 flex cursor-pointer items-center justify-center border bg-surface-overlay shadow-popover transition-colors hover:text-text',
          isPopoverOpen ? 'border-action text-text' : 'border-line-strong text-text-muted',
        )}>
        <NoteIcon size="size-5" aria-hidden />
        {hasNote && <span aria-hidden className="absolute top-1.5 right-1.5 size-2 rounded-full bg-action" />}
      </motion.button>

      <Popover
        id={POPOVER_ID}
        isOpen={isPopoverOpen}
        anchorRef={buttonRef}
        onClose={() => setIsPopoverOpen(false)}
        label="Day note">
        <DayNote date={date} isEditingOnMount />
      </Popover>
    </>
  );
};

export default PeekNote;
