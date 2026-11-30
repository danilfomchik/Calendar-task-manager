import {TDateKey} from '@/services/dateUtils';

export type TBoardFreeDayProps = {
  date: TDateKey;
  // whether Coming up is on screen beside or below the board (the open drawer, or its blocks below lg), so the board
  // leaves the days after the Next event to it
  isComingUpShown: boolean;
};
