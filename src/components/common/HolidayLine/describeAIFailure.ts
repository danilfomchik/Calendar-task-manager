import {TAIFailure} from '@/redux/dateHolidaysGenerator/aiFailure';

export type TAIFailureCopy = {
  // the full sentence: the About this day block's caption line, and what the Holiday line announces
  message: string;
  // the short reason: the folded drawer band's reading and the Details sheet's spoken summary
  reading: string;
  // what the Holiday line's error row shows after "AI ·": the reading, with the wait when Groq gave one
  line: string;
  // a Retry could change the outcome
  canRetry: boolean;
  // nothing worth a prime slot: the drawer folds the About this day block to its band until the user opens it
  isQuiet: boolean;
};

// Why AI insights have no answer, in the Holiday line's and the About this day block's words, and whether Retry is
// offered. Only a first failure keeps the Day block open; a failure a Retry already could not fix, a rate limit and a
// refused key fold it to a one-word band.
export const describeAIFailure = (failure: TAIFailure): TAIFailureCopy => {
  switch (failure.kind) {
    case 'refused':
      return {
        message: 'AI insight isn’t set up for this app.',
        reading: 'Not set up',
        line: 'Not set up',
        canRetry: false,
        isQuiet: true,
      };
    case 'limit':
      return {
        message: `AI request limit reached. Try again ${failure.waitMinutes ? `in ${failure.waitMinutes} min` : 'later'}.`,
        reading: 'Limit reached',
        line: failure.waitMinutes ? `Limit reached · try in ${failure.waitMinutes} min` : 'Limit reached',
        canRetry: true,
        isQuiet: true,
      };
    case 'stillFailing':
      return {
        message: 'Still couldn’t load AI insight. Try again later.',
        reading: 'Unavailable',
        line: 'Unavailable',
        canRetry: true,
        isQuiet: true,
      };
    case 'failed':
      return {
        message: 'Couldn’t load AI insight.',
        reading: 'Couldn’t load',
        line: 'Couldn’t load',
        canRetry: true,
        isQuiet: false,
      };
  }
};
