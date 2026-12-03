import {ReactNode, Ref} from 'react';

export type TDrawerToggleProps = {
  // whether this form is the one in view: the bar while the drawer is open, the rail while it is shut
  isShown: boolean;
  isOpen: boolean;
  onToggle: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
  // the form's own layout and frame
  className: string;
  children: ReactNode;
};
