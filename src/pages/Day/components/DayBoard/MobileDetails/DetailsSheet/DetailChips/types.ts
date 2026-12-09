import {TDetailItem, TDetailKey} from '@/pages/Day/components/DayBoard/types';

export type TDetailChipsProps = {
  items: TDetailItem[];
  // the id of a block, for the chip that opens it
  blockId: (key: TDetailKey) => string;
  onOpen: (key: TDetailKey, opener: HTMLElement) => void;
};
