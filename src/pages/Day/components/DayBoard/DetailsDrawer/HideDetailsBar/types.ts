import {Ref} from 'react';

export type THideDetailsBarProps = {
  isOpen: boolean;
  onToggle: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
};
