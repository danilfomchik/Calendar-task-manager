export type TDayNoteProps = {
  date: string;
  // Mount in the editor instead of at rest (or the "Add a note" line), for a note opened to be written: the caret goes
  // to the end of the text, and the opener focuses the field itself
  isEditingOnMount?: boolean;
};
