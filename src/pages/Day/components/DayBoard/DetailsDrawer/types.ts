import {TDateKey} from '@/services/dateUtils';

export type TDetailsDrawerProps = {
  date: TDateKey;
  isOpen: boolean;
  onToggle: () => void;
  // lg and up, where the drawer can close, stays in view and folds its blocks
  isDrawerAvailable: boolean;
};
