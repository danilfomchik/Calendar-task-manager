import {ButtonHTMLAttributes, Ref} from 'react';

import {TAIFailureCopy} from '@/components/common/HolidayLine/describeAIFailure';
import {THolidayLineStatus} from '@/components/common/HolidayLine/types';

// Extra button attributes (onClick, aria-expanded, aria-haspopup, aria-controls...) are passed to the chip so a
// caller can turn it into a popover trigger; the ref is forwarded to the same button
export type THolidayLineChipProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'className' | 'type' | 'name'
> & {
  status: THolidayLineStatus;
  // Called by the error row's Retry button
  onRetry: () => void;
  // Why the error row has no answer (its wording and whether Retry is offered); null unless status is 'error'
  failure: TAIFailureCopy | null;
  // Swaps the error row's warning mark for a spinner and Retry's label for "Thinking…", and disables Retry
  isRetrying?: boolean;
  // The holiday's name, shown when status is 'holiday'
  name: string | null;
  // Where the holiday is observed (a country or "Worldwide"), shown in the chip's AI label; null when unknown
  region?: string | null;
  className?: string;
  // The always-mounted row around the chip; a popover returns focus here when the chip itself has gone
  slotRef?: Ref<HTMLDivElement>;
};
