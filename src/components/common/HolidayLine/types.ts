import {TAIFailureCopy} from '@/components/common/HolidayLine/describeAIFailure';
import {TAIInsights} from '@/redux/dateHolidaysGenerator/parseAIContent';

export type THolidayLineProps = {
  // The selected date; changing it closes the popover
  date: string;
  // Hold the row's 32px on a day with no holiday, so what sits below never moves when the date changes (Home's
  // Agenda panel and Bottom sheet). Off, the row is absent on such a day while nothing is loading or failed.
  reserveSpace?: boolean;
  // Without reserveSpace, a focused Retry that finds no holiday removes the row, and focus has nowhere in it to go:
  // called then, so the caller moves focus on (the Day page's Details drawer and sheet) instead of letting it fall to
  // the page
  onEmptied?: () => void;
  className?: string;
};

// What the Holiday line row shows: a skeleton while the date settles and loads, the error row (with why, and Retry
// where it could help) when the request failed, the holiday chip when the answer names one, and nothing otherwise
export type THolidayLineStatus = 'loading' | 'error' | 'holiday' | 'none';

type THolidayLineBase = {
  // AI insights flag; when false render nothing and reserve no space
  isEnabled: boolean;
  // True while the error row's Retry is in flight: the row stays, with a spinner and Retry reading "Thinking…"
  isRetrying: boolean;
  // Refetches the selected date's answer (the error row's Retry); only call it once the date has settled
  retry: () => void;
};

// Parsed answer for exactly the selected date; insights and name are set exactly when status is 'holiday', failure
// exactly when status is 'error'
export type THolidayLineState = THolidayLineBase &
  (
    | {status: 'holiday'; insights: TAIInsights; name: string; failure: null}
    | {status: 'error'; insights: null; name: null; failure: TAIFailureCopy}
    | {status: 'loading' | 'none'; insights: null; name: null; failure: null}
  );
