import {useMemo} from 'react';

import {getAIFailure} from './aiFailure';
import {IS_AI_INSIGHTS_ENABLED} from './enabled';
import {useGetDayHolidaysInfoQuery} from './holidaysApi';

type TUseAIInsightsOptions = {skip?: boolean};

// The AI insights answer (parsed by holidaysApi) for a date. Uses the query's current data, so an answer cached for a
// previous date is never returned while another date loads. Skipped (insights null) when AI insights are off (no flag
// or no key); callers read `isEnabled` instead of the flag, so this is the one place it is checked. `failure` says why
// a settled query has no answer (see aiFailure.ts); it is null while loading and when the answer is in.
export const useAIInsights = (date: string | undefined, {skip = false}: TUseAIInsightsOptions = {}) => {
  const isSkipped = skip || !IS_AI_INSIGHTS_ENABLED || !date;
  const {currentData, error, isFetching, isUninitialized, isError, refetch} = useGetDayHolidaysInfoQuery(date, {
    skip: isSkipped,
  });
  const insights = currentData ?? null;
  const isSettled = !isSkipped && !isFetching && !isUninitialized;
  const failure = useMemo(() => (isSettled && isError ? getAIFailure(error) : null), [isSettled, isError, error]);

  return {isEnabled: IS_AI_INSIGHTS_ENABLED, insights, isFetching, isUninitialized, failure, refetch};
};
