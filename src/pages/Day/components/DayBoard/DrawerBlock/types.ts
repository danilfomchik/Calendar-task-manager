import {ReactNode} from 'react';

export type TDrawerBlockProps = {
  // the block's name, shown in the header
  title: ReactNode;
  // a quieter detail beside the name (the Weather's place)
  meta?: ReactNode;
  // the control at the end of the header (Change, Cancel, Retry)
  action?: ReactNode;
  // an accessible name when it should differ from the visible title
  label?: string;
  isBusy?: boolean;
  children: ReactNode;
};
