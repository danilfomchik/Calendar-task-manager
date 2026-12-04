import {AI_INSIGHTS_FOOTNOTE} from '@/components/common/AIInsightsBody/constants';
import {describeAIFailure} from '@/components/common/HolidayLine/describeAIFailure';
import SparkleIcon from '@/components/ui/icons/SparkleIcon';
import {useAIInsights} from '@/redux/dateHolidaysGenerator/useAIInsights';

import DrawerBlock from '../DrawerBlock';
import BlockAction from '../DrawerBlock/BlockAction';
import {useKeepingAction} from '../DrawerSlotContext';
import {useRetry} from '../useRetry';
import {TAIInsightNoticeProps} from './types';

// The holiday and the "Did you know" fact as a notice. Nothing when AI insights are off (no flag or no key); one quiet
// loading line, then the notice (with no header control) or one caption line saying why there is none
// (describeAIFailure), with Retry where it could help (aria-disabled while it runs, so focus stays on it). Failures a
// Retry cannot fix now fold the block in the drawer (useDetailItems marks them quiet). The block is optional and sits
// below Weather and Coming up, so appearing or going moves nothing above it.
const AIInsightNotice = ({date}: TAIInsightNoticeProps) => {
  const {isEnabled, insights, isFetching, isUninitialized, failure, refetch} = useAIInsights(date);
  const {isRetrying, retry} = useRetry(refetch);
  // a pressed Retry keeps the block open even if it fails again (a quiet failure would otherwise fold it, and the
  // focused Retry with it)
  const keepAndRetry = useKeepingAction(retry);

  if (!isEnabled) return null;

  const isBusy = isRetrying || isFetching || isUninitialized;
  const failureCopy = failure ? describeAIFailure(failure) : null;
  // "Thinking…" while a request runs (so focus stays on a pressed Retry), then Retry only where it could help
  const hasRetry = isBusy || Boolean(failureCopy?.canRetry);

  return (
    <DrawerBlock
      label="AI insight"
      title={
        <>
          <span aria-hidden className="shrink-0 self-center text-action">
            <SparkleIcon size="size-4" />
          </span>
          About this day
        </>
      }
      action={
        // no control once the answer is in (asking again only rerolls the same day), nor when a Retry cannot help
        hasRetry ? (
          <BlockAction onClick={keepAndRetry} isDisabled={isBusy}>
            {isBusy ? 'Thinking…' : 'Retry'}
          </BlockAction>
        ) : undefined
      }>
      {isBusy || failureCopy || !insights ? (
        // One caption-height line for loading and failure alike (same height, so nothing jumps); a status region, so
        // the failure is announced politely. Retry lives in the header band.
        <div
          role="status"
          className="flex min-h-11 flex-wrap items-center gap-x-1 text-caption text-text-muted md:min-h-8">
          {isBusy ? (
            <>
              <span className="sr-only">{isRetrying ? 'Retrying' : 'Loading'}</span>
              <span aria-hidden>Looking up this day…</span>
            </>
          ) : (
            <span>{failureCopy?.message}</span>
          )}
        </div>
      ) : (
        <>
          {insights.holiday && (
            <div className="flex flex-col gap-1">
              <p className="text-h5">{insights.holiday.name}</p>
              {insights.holiday.region && <p className="text-caption text-text-muted">{insights.holiday.region}</p>}
              {insights.holiday.description && (
                <p className="text-para-s text-text-muted">{insights.holiday.description}</p>
              )}
            </div>
          )}
          {insights.fact && (
            <p className="border-t border-line pt-3 text-para-s text-text">
              <span className="mb-1 block text-caption text-text-muted">Did you know</span>
              {insights.fact}
            </p>
          )}
          <p className="text-caption text-text-muted">{AI_INSIGHTS_FOOTNOTE}</p>
        </>
      )}
    </DrawerBlock>
  );
};

export default AIInsightNotice;
