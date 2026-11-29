import {TDateKey} from '@/services/dateUtils';

export type TNoteFieldProps = {
  date: TDateKey;
  // the Show all popover's editor: focused on open with the caret at the end, and free to grow (the popover scrolls)
  isInPopover?: boolean;
  // told when the field gains or loses focus
  onWritingChange?: (isWriting: boolean) => void;
};
