import {TAIFailure} from '@/redux/dateHolidaysGenerator/aiFailure';

export type TAIFailureCopy = {
  // the caption line in the open block
  message: string;
  // the folded drawer band's reading and the Details sheet's spoken summary
  reading: string;
  // a Retry could change the outcome
  canRetry: boolean;
  // nothing worth a prime slot: the drawer folds the block to its band until the user opens it
  isQuiet: boolean;
};

// What the About this day block says when AI insights have no answer. Only a first failure keeps the block open;
// a failure a Retry already could not fix, a rate limit and a refused key fold it to a one-word band.
export const describeAIFailure = (failure: TAIFailure): TAIFailureCopy => {
  switch (failure.kind) {
    case 'refused':
      return {message: 'AI insight isn’t set up for this app.', reading: 'Not set up', canRetry: false, isQuiet: true};
    case 'limit':
      return {
        message: `AI request limit reached. Try again ${failure.waitMinutes ? `in ${failure.waitMinutes} min` : 'later'}.`,
        reading: 'Limit reached',
        canRetry: true,
        isQuiet: true,
      };
    case 'stillFailing':
      return {
        message: 'Still couldn’t load AI insight. Try again later.',
        reading: 'Unavailable',
        canRetry: true,
        isQuiet: true,
      };
    case 'failed':
      return {message: 'Couldn’t load AI insight.', reading: 'Couldn’t load', canRetry: true, isQuiet: false};
  }
};
