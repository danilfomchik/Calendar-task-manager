import {Ref} from 'react';

export type TDrawerToggleProps = {
  // 'bar' is the "Hide details" bar at the top of the open drawer, 'rail' the full-height strip of the shut one
  variant: 'bar' | 'rail';
  isOpen: boolean;
  onToggle: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
};
