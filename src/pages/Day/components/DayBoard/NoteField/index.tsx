import {useEffect, useRef, useState} from 'react';

import RemoveButton from '@/components/common/DayNote/DayNoteEditor/RemoveButton';
import {useDayNoteDraft} from '@/components/common/DayNote/DayNoteEditor/useDayNoteDraft';
import {cx} from '@/services/utils';

import {useDrawerSlot} from '../DrawerSlotContext';
import {SHOW_ALL_ROW} from '../drawerFolds';
import {TNoteFieldProps} from './types';

// The Day note, optional and light: an empty day shows only a quiet "Add a note" line, no frame. It opens into a
// borderless writing area under a hairline (plain text per date, saved shortly after typing stops by useDayNoteDraft,
// the same autosave as Home's Day note, with a "Saved" status for a moment). A muted × at the right removes the note in
// one click, as on Home, and focus moves to "Add a note" in its place. An emptied note closes again and is deleted by
// the slice. Mount it keyed by date, so a draft belongs to one day. In the lg drawer, while it is written, it stops
// growing at the room the drawer has left (the slot's cut limit) and scrolls instead. Focusing it changes nothing in the
// drawer; only once the text makes the field grow does it keep its block open, so the other blocks give way to it.
const NoteField = ({date, isInPopover = false, onWritingChange}: TNoteFieldProps) => {
  const {draft, isSaved, change, flush, remove} = useDayNoteDraft(date);
  const [isOpen, setIsOpen] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const {cutLimit, onKeep} = useDrawerSlot();
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  // the text's height when writing started, so keeping waits for the note to actually grow
  const startHeight = useRef(0);
  const addRef = useRef<HTMLButtonElement>(null);
  // set by removeNote(): focus "Add a note" once it replaces the field
  const shouldFocusAdd = useRef(false);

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

  useEffect(() => {
    if (!shouldFocusAdd.current || !addRef.current) return;

    shouldFocusAdd.current = false;
    addRef.current.focus();
  });

  const setWriting = (value: boolean) => {
    setIsWriting(value);
    onWritingChange?.(value);
  };

  // The pressed × goes with the field, so focus is handed to "Add a note" instead of dropping to <body>
  const removeNote = () => {
    remove();
    setIsOpen(false);
    setWriting(false);
    shouldFocusAdd.current = true;
  };

  // no Show all row while it is written, so the field also takes that row's room
  const cap = !isInPopover && isWriting && cutLimit !== null ? cutLimit + SHOW_ALL_ROW : undefined;

  if (!isOpen && draft === '') {
    return (
      <button
        ref={addRef}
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
        onChange={e => {
          change(e.target.value);
          if (!isInPopover && e.target.scrollHeight > startHeight.current) onKeep();
        }}
        onFocus={e => {
          startHeight.current = e.target.scrollHeight;
          setWriting(true);
        }}
        onBlur={() => {
          setWriting(false);
          flush();
          if (draft.trim() === '') setIsOpen(false);
        }}
        placeholder="Write anything about this day"
        style={cap ? {maxHeight: cap} : undefined}
        className={cx(
          'w-full resize-none border-b border-field-line bg-transparent px-1 py-2 pr-24 text-para-m field-sizing-content text-text placeholder:text-text-faint focus:border-action focus-visible:outline-none! md:text-para-s',
          // the lg drawer and the popover let a note grow; the Details sheet and the tablet grid keep it short
          isInPopover ? 'min-h-24' : 'max-lg:max-h-40',
        )}
      />
      <div className="absolute top-2 right-1 flex items-center gap-2">
        <span role="status" className="pointer-events-none text-caption text-text-muted">
          {isSaved ? 'Saved ✓' : ''}
        </span>
        <RemoveButton onClick={removeNote} isAvailable={draft !== ''} />
      </div>
    </div>
  );
};

export default NoteField;
