import {Ref} from 'react';

import {TDateKey} from '@/services/dateUtils';

export type TBackToMonthProps = {
  // the date Home opens on when it hasn't been shown yet this session
  date: TDateKey;
  className?: string;
  // the month label's own classes (the Calendars header hides it on phones while a calendar's name is docked beside it;
  // the button keeps its aria-label)
  labelClassName?: string;
  // the Masthead hands focus here when Back to {day} leaves the row from under it
  buttonRef?: Ref<HTMLButtonElement>;
};
