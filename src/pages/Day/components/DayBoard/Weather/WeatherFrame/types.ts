import {ReactNode} from 'react';

export type TWeatherFrameProps = {
  children: ReactNode;
  // the control at the end of the header (Change, Cancel)
  action?: ReactNode;
  // the place the gate is for, shown beside the name
  place?: string | null;
  isBusy?: boolean;
};
