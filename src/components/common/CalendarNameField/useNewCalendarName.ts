import {useId, useState} from 'react';
import {useSelector} from 'react-redux';

import {createCalendar} from '@/redux/myCalendars/myCalendarsSlice';
import {selectCalendarsList} from '@/redux/myCalendars/selectors';
import {TCalendarId} from '@/redux/myCalendars/types';
import {useAppDispatch} from '@/redux/store';
import {getCalendarNameError, getPaletteColorName, pickNewCalendarColor} from '@/services/calendars';

import {TNameSubmitVia} from './types';

// Naming a new calendar in a CalendarNameField (the Calendars page's New calendar row, the event form's calendar
// field). Enter or leaving the field creates it at the end of the list; a refused name on Enter keeps the field open
// with the reason, and leaving an empty field just closes it. `onStop` closes the field (focus moves back unless `via`
// is a blur); `onCreated` gets the new calendar's id and how the name was submitted.
export const useNewCalendarName = (
  onStop: (via?: TNameSubmitVia) => void,
  onCreated?: (id: TCalendarId, via: TNameSubmitVia) => void,
) => {
  const dispatch = useAppDispatch();
  // a colour picked from the palette before creating; otherwise the first unused one
  const [pickedColor, setPickedColor] = useState<string | null>(null);
  const calendars = useSelector(selectCalendarsList);
  const [refusal, setRefusal] = useState<string | null>(null);
  const refusalId = useId();

  const handleSubmit = (value: string, via: TNameSubmitVia) => {
    if (via === 'blur' && !value.trim()) {
      setRefusal(null);
      onStop(via);
      return;
    }

    const error = getCalendarNameError(calendars, value);
    setRefusal(error);

    if (error) {
      if (via === 'blur') onStop(via);
      return;
    }

    const {payload} = dispatch(createCalendar(value, pickedColor ?? undefined));
    onCreated?.(payload.id, via);
    setPickedColor(null);
    onStop(via);
  };

  // the colour the new calendar will get, named in the field's label since its dot is decorative
  const color = pickedColor ?? pickNewCalendarColor(calendars);

  const handleCancel = () => {
    setRefusal(null);
    setPickedColor(null);
    onStop();
  };

  return {
    color,
    refusal,
    refusalId,
    setPickedColor,
    clearRefusal: () => setRefusal(null),
    // props for the CalendarNameField
    fieldProps: {
      label: `New calendar name (colour: ${getPaletteColorName(color)})`,
      // the field opens in place of the control that asked for it, so its placeholder says what the field is for
      placeholder: 'Name the new calendar',
      errorId: refusal ? refusalId : undefined,
      onSubmit: handleSubmit,
      onCancel: handleCancel,
    },
  };
};
