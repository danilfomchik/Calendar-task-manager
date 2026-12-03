import {TSheetApi} from '../types';

export type TSheetHandleProps = Pick<TSheetApi, 'isOpen' | 'startDrag' | 'guardClick'> & {
  onToggle: () => void;
  expandLabel: string;
  collapseLabel: string;
  // Height, surface tone and where the 44px hit area starts (`before:top-*`), e.g. `h-6 bg-surface-overlay before:top-0`
  className: string;
};
