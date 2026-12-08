import {KeyboardEvent, useRef} from 'react';

import {TEXT_FIELD_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';

import {TCalendarNameFieldProps} from './types';

// The in-place calendar name input (the Calendars hero, a new calendar's row, the event form's calendar field): focused
// when it appears (text selected, or the caret where the name was clicked), confirmed with Enter or by leaving it,
// abandoned with Esc. No Save button: the caller saves on confirm.
const CalendarNameField = ({
  defaultValue = '',
  label,
  placeholder,
  caretAt,
  className,
  errorId,
  onSubmit,
  onCancel,
}: TCalendarNameFieldProps) => {
  // Enter and Esc usually unmount the field, which may blur it: settle once, so that blur doesn't submit again. Typing
  // unsettles it, for a name refused on Enter that is then corrected.
  const isSettledRef = useRef(false);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      isSettledRef.current = true;
      onSubmit(e.currentTarget.value, 'enter');
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      isSettledRef.current = true;
      onCancel();
    }
  };

  return (
    <input
      type="text"
      // it appears only on the user's own click
      autoFocus
      defaultValue={defaultValue}
      aria-label={label}
      placeholder={placeholder}
      aria-invalid={errorId ? true : undefined}
      aria-describedby={errorId}
      maxLength={60}
      enterKeyHint="done"
      onFocus={e => {
        if (caretAt === undefined) e.currentTarget.select();
        else e.currentTarget.setSelectionRange(caretAt, caretAt);
      }}
      onChange={() => {
        isSettledRef.current = false;
      }}
      onKeyDown={handleKeyDown}
      onBlur={e => {
        if (!isSettledRef.current) onSubmit(e.currentTarget.value, 'blur');
      }}
      className={className ?? cx(TEXT_FIELD_CLASS, 'h-11 py-0 md:h-9')}
    />
  );
};

export default CalendarNameField;
