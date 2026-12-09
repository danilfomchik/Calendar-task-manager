import {FetchBaseQueryError} from '@reduxjs/toolkit/query/react';

// A failed Groq request, with how many requests for that date have failed in a row (counted in holidaysApi)
export type TAIQueryError = FetchBaseQueryError & {attempt: number};

// Why AI insights are missing, as far as the response tells:
// - `refused`: Groq turned the request down (401/403 for the key, or any other 4xx but a timeout or the rate limit,
//   e.g. a retired model); nothing a Retry can change
// - `limit`: Groq's rate limit (429); `waitMinutes` when its message says how long
// - `failed`: a first network, timeout or server failure, or an answer that could not be read; a Retry may help
// - `stillFailing`: the same after a Retry (or an earlier visit) failed too
export type TAIFailure =
  {kind: 'refused'} | {kind: 'limit'; waitMinutes: number | null} | {kind: 'failed'} | {kind: 'stillFailing'};

export const isAIQueryError = (error: unknown): error is TAIQueryError =>
  typeof error === 'object' && error !== null && 'status' in error && 'attempt' in error;

// Groq says "Please try again in 11m30.336s" (or "1h2m", "2.5s", "432ms"); rounded up to whole minutes
const parseWaitMinutes = (data: unknown): number | null => {
  const message =
    typeof data === 'object' && data !== null && 'error' in data
      ? (data as {error?: {message?: unknown}}).error?.message
      : null;
  const match =
    typeof message === 'string'
      ? /try again in (?:(\d+)h)?(?:(\d+)m(?!s))?(?:([\d.]+)s)?(?:([\d.]+)ms)?/i.exec(message)
      : null;

  if (!match || !match[0].match(/\d/)) return null;

  const [, hours = '0', minutes = '0', seconds = '0', milliseconds = '0'] = match;
  const total = Number(hours) * 60 + Number(minutes) + Number(seconds) / 60 + Number(milliseconds) / 60_000;

  return Number.isFinite(total) && total > 0 ? Math.ceil(total) : null;
};

// Statuses in the 4xx range that are not a refusal: a timeout, and the rate limit (which is its own failure)
const NOT_REFUSALS = [408, 429];

// A 4xx other than a timeout or the rate limit: the request itself is turned down
const isRefusal = (status: TAIQueryError['status']) =>
  typeof status === 'number' && status >= 400 && status < 500 && !NOT_REFUSALS.includes(status);

// The failure behind a failed query's `error` (an unreadable answer is one too: holidaysApi only succeeds with one)
export const getAIFailure = (error: unknown): TAIFailure => {
  if (!isAIQueryError(error)) return {kind: 'failed'};

  if (error.status === 429) return {kind: 'limit', waitMinutes: parseWaitMinutes(error.data)};
  if (isRefusal(error.status)) return {kind: 'refused'};

  return error.attempt > 1 ? {kind: 'stillFailing'} : {kind: 'failed'};
};
