import {useEffect, useRef, useState} from 'react';

import {useDayNoteDraft} from '@/components/common/DayNote/DayNoteEditor/useDayNoteDraft';
import {cx} from '@/services/utils';

import {useDrawerSlot} from '../DrawerSlotContext';
import {SHOW_ALL_ROW} from '../drawerFolds';
import {TNoteFieldProps} from './types';

// The Day note, optional and light: an empty day shows only a quiet "Add a note" line, no frame. It opens into a
// borderless writing area under a hairline (plain text per date, saved shortly after typing stops by useDayNoteDraft,
// the same autosave as Home's Day note, with a "Saved" status for a moment). An emptied note closes again and is
// deleted by the slice. Mount it keyed by date, so a draft belongs to one day. In the lg drawer, while it is written,
// it stops growing at the room the drawer has left (the slot's cut limit) and scrolls instead.
const NoteField = ({date, isInPopover = false, onWritingChange}: TNoteFieldProps) => {
  const {draft, isSaved, change, flush} = useDayNoteDraft(date);
  const [isOpen, setIsOpen] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const {cutLimit} = useDrawerSlot();
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  // The popover moves focus to its panel once it mounts, so the editor takes it back a frame later
  useEffect(() => {
    if (!isInPopover) return;

    const frame = requestAnimationFrame(() => {
      const field = fieldRef.current;
      if (!field) return;
      field.focus({preventScroll: true});
      field.setSelectionRange(field.value.length, field.value.length);
    });

    return () => cancelAnimationFrame(frame);
  }, [isInPopover]);

  const setWriting = (value: boolean) => {
    setIsWriting(value);
    onWritingChange?.(value);
  };

  // no Show all row while it is written, so the field also takes that row's room
  const cap = !isInPopover && isWriting && cutLimit !== null ? cutLimit + SHOW_ALL_ROW : undefined;

  if (!isOpen && draft === '') {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex min-h-11 w-full cursor-pointer items-center gap-2 px-1 text-left text-para-s text-text-muted transition-colors hover:text-text md:min-h-8">
        <span aria-hidden className="text-text-faint">
          +
        </span>
        Add a note to this day
      </button>
    );
  }

  return (
    <div className="relative">
      <textarea
        ref={fieldRef}
        autoFocus={isOpen}
        aria-label="Day note"
        rows={1}
        value={draft}
        onChange={e => change(e.target.value)}
        onFocus={() => setWriting(true)}
        onBlur={() => {
          setWriting(false);
          flush();
          if (draft.trim() === '') setIsOpen(false);
        }}
        placeholder="Write anything about this day"
        style={cap ? {maxHeight: cap} : undefined}
        className={cx(
          'w-full resize-none border-b border-field-line bg-transparent px-1 py-2 pr-16 text-para-m field-sizing-content text-text placeholder:text-text-faint focus:border-action focus-visible:outline-none! md:text-para-s',
          // the lg drawer and the popover let a note grow; the Details sheet and the tablet grid keep it short
          isInPopover ? 'min-h-24' : 'max-lg:max-h-40',
        )}
      />
      <span role="status" className="pointer-events-none absolute right-1 bottom-2 text-caption text-text-muted">
        {isSaved ? 'Saved ✓' : ''}
      </span>
    </div>
  );
};

export default NoteField;
