import {TDetailItem, TDetailKey} from '@/pages/Day/components/DayBoard/types';

export type TJumpBarProps = {
  // the blocks in the stack's order, the lead first
  items: TDetailItem[];
  // the id of a block, for the tab that opens it
  blockId: (key: TDetailKey) => string;
  onOpen: (key: TDetailKey, opener: HTMLElement) => void;
};
