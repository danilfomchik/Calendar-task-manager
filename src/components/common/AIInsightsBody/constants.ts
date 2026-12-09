import PullQuoteFact from './PullQuoteFact';
import {TAIInsightsBodyVariant, TAIInsightsVariant} from './types';

export const AI_INSIGHTS_FOOTNOTE = 'Written by AI, may contain mistakes';

// Everything a variant changes: text classes and how the "Did you know" fact renders.
export const AI_INSIGHTS_VARIANTS: Record<TAIInsightsBodyVariant, TAIInsightsVariant> = {
  popover: {
    nameClassName: 'text-h2',
    descriptionClassName: 'text-para-s text-text-muted',
    footnoteClassName: 'text-caption text-text-faint',
    Fact: PullQuoteFact,
  },
};
