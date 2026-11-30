import {TDateKey} from '@/services/dateUtils';

export type TBoardEventsProps = {
  date: TDateKey;
  // Coming up is on screen (the open drawer, or the drawer blocks below lg), so a free day leaves the later days to it
  isComingUpShown: boolean;
};
