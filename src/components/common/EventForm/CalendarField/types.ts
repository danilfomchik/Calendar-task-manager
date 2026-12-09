import {ReactNode} from 'react';
import {Control} from 'react-hook-form';

import {TFormValues} from '../types';

export type TCalendarFieldProps = {
  control: Control<TFormValues>;
  // NO_CALENDAR, the calendar ids in order, then NEW_CALENDAR_OPTION
  options: string[];
  customOption: (option: string) => ReactNode;
  // id of the form's "Calendar" caption, which names the dropdown
  labelledBy: string;
};
