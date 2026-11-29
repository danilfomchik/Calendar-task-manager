import {ComponentType} from 'react';

import {TDateKey} from '@/services/dateUtils';

import AIInsightNotice from './AIInsightNotice';
import ComingUp from './ComingUp';
import NoteSection from './NoteSection';
import Weather from './Weather';
import {TDetailKey} from './types';

// The component behind each detail, shared by the Details drawer and the Details sheet
export const DETAIL_BLOCKS: Record<TDetailKey, ComponentType<{date: TDateKey}>> = {
  weather: Weather,
  comingUp: ComingUp,
  aboutThisDay: AIInsightNotice,
  note: NoteSection,
};
