import {TDetailItem} from '@/pages/Day/components/DayBoard/types';

export type TLeadButtonProps = {
  item: TDetailItem;
  // the id of the block it opens
  controlsId: string;
  // opens the sheet at this block, with the button as the opener focus returns to
  onOpen: (opener: HTMLElement) => void;
};
