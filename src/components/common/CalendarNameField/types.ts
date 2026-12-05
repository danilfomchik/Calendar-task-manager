// How a name was confirmed: Enter keeps focus in the row, a blur means focus has already gone elsewhere
export type TNameSubmitVia = 'enter' | 'blur';

export type TCalendarNameFieldProps = {
  defaultValue?: string;
  // the field's accessible name ("Name of Work", "New calendar name")
  label: string;
  // id of the message explaining a refused name, while one is shown
  errorId?: string;
  // Enter or blur; the caller checks the name rules and saves or refuses
  onSubmit: (value: string, via: TNameSubmitVia) => void;
  // Esc: leave without saving
  onCancel: () => void;
};
