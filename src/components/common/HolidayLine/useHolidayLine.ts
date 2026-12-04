import {useCallback, useEffect, useState} from 'react';

import {TAIFailure} from '@/redux/dateHolidaysGenerator/aiFailure';
import {useAIInsights} from '@/redux/dateHolidaysGenerator/useAIInsights';

import {describeAIFailure} from './describeAIFailure';
import {THolidayLineState} from './types';

const SETTLE_MS = 400;
// What a hung request, or a Retry with no earlier failure on record, reads as: a first failure a Retry may fix
const FAILED: TAIFailure = {kind: 'failed'};
// The Groq request has no timeout of its own; past this the skeleton gives way to the error row and its Retry
const LOADING_TIMEOUT_MS = 15_000;

// The date once it has stopped changing for SETTLE_MS, so clicking through days fires one request, not one per click
const useSettledDate = (date: string) => {
  const [settled, setSettled] = useState(date);

  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(date), SETTLE_MS);

    return () => window.clearTimeout(timer);
  }, [date]);

  return settled;
};

// Data for the Holiday line: the selected date's AI insights, requested only once the date has settled and shown
// only when the answer belongs to that date (useAIInsights reads currentData, so no stale answer leaks). Loading is
// capped at LOADING_TIMEOUT_MS, after which the row shows the error state with Retry. A failed request carries its
// reason (describeAIFailure): the wording and whether Retry is offered
export const useHolidayLine = (date: string): THolidayLineState => {
  const settled = useSettledDate(date);
  const isSettled = settled === date;

  const {isEnabled, insights, isFetching, failure, refetch} = useAIInsights(settled, {skip: !isSettled});

  // The date whose Retry is in flight; keyed by date so a retry that outlives a date change never marks another day
  const [retryingDate, setRetryingDate] = useState<string | null>(null);
  const isRetrying = isSettled && retryingDate === settled;

  // The date whose request ran past LOADING_TIMEOUT_MS. Each Retry restarts the clock (attempt), and the mark is
  // dropped once nothing is in flight, so a later request for the same date starts with a fresh one
  const isPending = isSettled && isFetching;
  const [timedOutDate, setTimedOutDate] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const isTimedOut = isPending && timedOutDate === settled;

  if (!isPending && timedOutDate !== null) setTimedOutDate(null);

  useEffect(() => {
    if (!isPending) return;

    const timer = window.setTimeout(() => {
      setTimedOutDate(settled);
      // a Retry that hangs as well turns its spinner back into the error row
      setRetryingDate(current => (current === settled ? null : current));
    }, LOADING_TIMEOUT_MS);

    return () => window.clearTimeout(timer);
  }, [isPending, settled, attempt]);

  const retry = useCallback(() => {
    const retried = settled;
    const done = () => setRetryingDate(current => (current === retried ? null : current));

    setTimedOutDate(null);
    setAttempt(count => count + 1);
    setRetryingDate(retried);
    refetch().then(done, done);
  }, [refetch, settled]);

  // The last failure seen, with its date: a Retry in flight has no failure of its own (the query is fetching), so the
  // row keeps saying why the previous attempt failed until the Retry settles
  const [lastFailure, setLastFailure] = useState<{date: string; failure: TAIFailure} | null>(null);

  if (failure && (lastFailure?.failure !== failure || lastFailure.date !== settled)) {
    setLastFailure({date: settled, failure});
  }

  const base = {isEnabled, isRetrying, retry};
  const answerless = (status: 'loading' | 'none'): THolidayLineState => ({
    ...base,
    status,
    insights: null,
    name: null,
    failure: null,
  });
  const errorState = (reason: TAIFailure): THolidayLineState => ({
    ...base,
    status: 'error',
    insights: null,
    name: null,
    failure: describeAIFailure(reason),
  });

  if (!isEnabled) return answerless('none');
  if (!isSettled) return answerless('loading');
  if (failure) return errorState(failure);
  // keep the error row (spinner on) while retrying instead of swapping to the skeleton and back
  if (isRetrying) return errorState(lastFailure?.date === settled ? lastFailure.failure : FAILED);
  // a request that ran too long shows the same row, as a retryable failure
  if (isTimedOut) return errorState(FAILED);
  if (isFetching) return answerless('loading');

  const name = insights?.holiday?.name;

  return insights && name ? {...base, status: 'holiday', insights, name, failure: null} : answerless('none');
};
