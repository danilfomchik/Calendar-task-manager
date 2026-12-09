import {Ref} from 'react';

export type TShowDetailsRailProps = {
  isOpen: boolean;
  onToggle: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
};
