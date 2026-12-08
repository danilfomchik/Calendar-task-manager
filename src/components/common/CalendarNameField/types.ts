// How a name was confirmed: Enter keeps focus in the row, a blur means focus has already gone elsewhere
export type TNameSubmitVia = 'enter' | 'blur';

export type TCalendarNameFieldProps = {
  defaultValue?: string;
  // the field's accessible name ("Name of Work", "New calendar name")
  label: string;
  // visible while the field is empty, where nothing else names it (a new calendar's name)
  placeholder?: string;
  // where to put the caret when the field appears (a name clicked in place: where it was clicked); without it the text
  // is selected
  caretAt?: number;
  // replaces the text-field look, for a name edited in place in the type it is shown in (the Calendars hero)
  className?: string;
  // id of the message explaining a refused name, while one is shown
  errorId?: string;
  // Enter or blur; the caller checks the name rules and saves or refuses
  onSubmit: (value: string, via: TNameSubmitVia) => void;
  // Esc: leave without saving
  onCancel: () => void;
};
