import {TEvent} from '@/redux/events/types';
import {TDateKey} from '@/services/dateUtils';

export type TNextEventRowProps = {
  // the first event after the Viewed day, which has none
  event: TEvent;
  // how many other events share its day, read as "+N more"
  moreCount: number;
  // the Viewed day, which the caption's "Next day" / "3 days later" counts from
  viewedDate: TDateKey;
};
