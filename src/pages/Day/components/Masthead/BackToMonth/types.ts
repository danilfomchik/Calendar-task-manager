import {Ref} from 'react';

import {TDateKey} from '@/services/dateUtils';

export type TBackToMonthProps = {
  date: TDateKey;
  className?: string;
  // the Masthead hands focus here when Back to {day} leaves the row from under it
  buttonRef?: Ref<HTMLButtonElement>;
};
