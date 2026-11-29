import {useState} from 'react';
import {useSelector} from 'react-redux';

import {selectDayNote} from '@/redux/dayNotes/selectors';

import FoldBody from '../FoldBody';
import FoldHeading from '../FoldHeading';
import NoteField from '../NoteField';
import {TNoteSectionProps} from './types';

// The Day note, the drawer's one optional block: no frame or header band like the others, so it reads lighter. A quiet
// "Note" label over the field, which stays a single "Add a note" line until the user chooses to write. In the lg
// drawer a written note folds like the other blocks (to its first words). When it is too long for the room left, it
// is cut with Show all at rest, and Show all opens it for writing in a popover; while it is written in place, the
// field stops growing at that room and scrolls instead, so focus never jumps mid-sentence.
const NoteSection = ({date}: TNoteSectionProps) => {
  const note = useSelector(selectDayNote(date)) ?? '';
  const [isWriting, setIsWriting] = useState(false);
  // While Show all is open the popover holds the one editor and the drawer shows the note as text: two drafts of one
  // note would overwrite each other. The drawer's editor comes back a frame after the popover closes, once the
  // popover's last save is in the store, so it starts from the latest text.
  const [isPreview, setIsPreview] = useState(false);

  const onShowAllChange = (isShowingAll: boolean) => {
    if (isShowingAll) setIsPreview(true);
    else requestAnimationFrame(() => setIsPreview(false));
  };

  return (
    <section aria-label="Note" className="flex flex-col gap-1 px-1">
      {/* the label's widened hit area reaches up only: the Note is the drawer's last block, and a target hanging past
          its foot would make the drawer scroll */}
      <FoldHeading
        title={note ? 'Note' : 'Note · optional'}
        className="text-caption tracking-widest text-text-faint before:bottom-0"
      />
      <FoldBody
        title="Note"
        label="Day note"
        canCut={!isWriting}
        popoverContent={<NoteField key={`${date}-all`} date={date} isInPopover />}
        onShowAllChange={onShowAllChange}>
        {isPreview ? (
          // the field's own metrics, so the note keeps its height and the cut stays put
          <p className="border-b border-field-line px-1 py-2 pr-24 text-para-m wrap-break-word whitespace-pre-wrap text-text-muted md:text-para-s">
            {note}
          </p>
        ) : (
          <NoteField key={date} date={date} onWritingChange={setIsWriting} />
        )}
      </FoldBody>
    </section>
  );
};

export default NoteSection;
