import {TNameSubmitVia} from './types';

// After a CalendarNameField closes: Enter and Esc keep the user where they were, so focus goes back to `getTarget()`
// (the control that opened the field); after a blur, focus has already gone where the user sent it
export const returnFocusAfterNaming = (
  via: TNameSubmitVia | undefined,
  getTarget: () => HTMLElement | null | undefined,
) => {
  if (via !== 'blur') requestAnimationFrame(() => getTarget()?.focus());
};
