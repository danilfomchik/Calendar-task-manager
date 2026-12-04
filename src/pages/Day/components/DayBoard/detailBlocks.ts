import {ComponentType} from 'react';

import DayNote from '@/components/common/DayNote';
import {TDateKey} from '@/services/dateUtils';

import AIInsightNotice from './AIInsightNotice';
import ComingUp from './ComingUp';
import Weather from './Weather';
import {TDetailKey} from './types';

// The component behind each detail, shared by the Details drawer and the Details sheet
export const DETAIL_BLOCKS: Record<TDetailKey, ComponentType<{date: TDateKey}>> = {
  weather: Weather,
  comingUp: ComingUp,
  aboutThisDay: AIInsightNotice,
  // Home's Day note, as it is: no heading and no fold
  note: DayNote,
};
