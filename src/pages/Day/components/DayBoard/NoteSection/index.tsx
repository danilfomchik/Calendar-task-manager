import FoldBody from '../FoldBody';
import FoldHeading from '../FoldHeading';
import NoteField from '../NoteField';
import {TNoteSectionProps} from './types';

// The Day note, the drawer's one optional block: no frame or header band like the others, so it reads lighter. A quiet
// "Note" label over the field, which stays a single "Add a note" line until the user chooses to write (no "· optional":
// nothing on the page is required, and the line under it already says the note is the user's to add). In the lg
// drawer a written note folds like the other blocks (to its first words).
const NoteSection = ({date}: TNoteSectionProps) => (
  <section aria-label="Note" className="flex flex-col gap-1 px-1">
    {/* the heading's hit area reaches 8px above the label, as every fold heading's does, but only into the 4px gap
        below it (-bottom-1, not the shared -bottom-2), so it ends where the note's own field starts: 28px tall */}
    <FoldHeading title="Note" className="text-caption tracking-widest text-text-faint before:-bottom-1" />
    <FoldBody>
      <NoteField key={date} date={date} />
    </FoldBody>
  </section>
);

export default NoteSection;
