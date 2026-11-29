import {ReactNode} from 'react';

export type TBlockActionProps = {
  children: ReactNode;
  onClick?: () => void;
  // aria-disabled rather than disabled, so the control keeps keyboard focus while it works
  isDisabled?: boolean;
  // an accessible name when it should differ from the visible text
  label?: string;
  autoFocus?: boolean;
};
