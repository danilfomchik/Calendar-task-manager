import {TAIFailure} from '@/redux/dateHolidaysGenerator/aiFailure';

export type TAIFailureCopy = {
  // the full sentence: what the Holiday line announces, and its error row's tooltip
  message: string;
  // what the Holiday line's error row shows after "AI ·": the short reason, with the wait when Groq gave one
  line: string;
  // a Retry could change the outcome
  canRetry: boolean;
};

// Why AI insights have no answer, in the Holiday line's words, and whether Retry is offered: only where it could help.
// A refused key cannot be fixed by retrying, and once a Retry has failed too ("Unavailable") trying again just now is
// pointless, so neither offers one
export const describeAIFailure = (failure: TAIFailure): TAIFailureCopy => {
  switch (failure.kind) {
    case 'refused':
      return {
        message: 'AI insight isn’t set up for this app.',
        line: 'Not set up',
        canRetry: false,
      };
    case 'limit':
      return {
        message: `AI request limit reached. Try again ${failure.waitMinutes ? `in ${failure.waitMinutes} min` : 'later'}.`,
        line: failure.waitMinutes ? `Limit reached · try in ${failure.waitMinutes} min` : 'Limit reached',
        canRetry: true,
      };
    case 'stillFailing':
      return {
        message: 'Still couldn’t load AI insight. Try again later.',
        line: 'Unavailable',
        canRetry: false,
      };
    case 'failed':
      return {
        message: 'Couldn’t load AI insight.',
        line: 'Couldn’t load',
        canRetry: true,
      };
  }
};
