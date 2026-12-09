import {TDetailItem} from '@/pages/Day/components/DayBoard/types';

export type TDetailChipProps = {
  item: TDetailItem;
  // the id of the block it opens
  controlsId: string;
  // opens the sheet at this block, with the chip as the opener focus returns to
  onOpen: (opener: HTMLElement) => void;
};
