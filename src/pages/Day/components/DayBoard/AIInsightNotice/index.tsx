import {AI_INSIGHTS_FOOTNOTE} from '@/components/common/AIInsightsBody/constants';
import SparkleIcon from '@/components/ui/icons/SparkleIcon';
import {useAIInsights} from '@/redux/dateHolidaysGenerator/useAIInsights';

import DrawerBlock from '../DrawerBlock';
import BlockAction from '../DrawerBlock/BlockAction';
import {useRetry} from '../useRetry';
import {TAIInsightNoticeProps} from './types';

// The holiday and the "Did you know" fact as a notice. Nothing when the Groq flag is off; one quiet loading line, then
// the notice (with no header control) or, for a failed request or malformed content, "AI insight unavailable" with
// Retry (aria-disabled while it runs, so focus stays on it). The block is optional and sits below Weather and Coming up,
// so appearing or going moves nothing above it.
const AIInsightNotice = ({date}: TAIInsightNoticeProps) => {
  const {isEnabled, insights, isFetching, isUninitialized, isError, refetch} = useAIInsights(date);
  const {isRetrying, retry} = useRetry(refetch);

  if (!isEnabled) return null;

  const isBusy = isRetrying || isFetching || isUninitialized;
  const hasInsights = Boolean(insights) && !isError;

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
        // no control once the answer is in: asking again only rerolls the same day
        !hasInsights || isBusy ? (
          <BlockAction onClick={retry} isDisabled={isBusy}>
            {isBusy ? 'Thinking…' : 'Retry'}
          </BlockAction>
        ) : undefined
      }>
      {isBusy || !insights || isError ? (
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
            <span>AI insight unavailable. Try again in a moment.</span>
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
