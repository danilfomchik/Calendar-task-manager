import {ComponentType} from 'react';

import AIInsightNotice from '@/pages/Day/components/DayBoard/AIInsightNotice';
import ComingUp from '@/pages/Day/components/DayBoard/ComingUp';
import NoteSection from '@/pages/Day/components/DayBoard/NoteSection';
import Weather from '@/pages/Day/components/DayBoard/Weather';

import {TDetailKey} from '../types';
import {TDetailBlockProps} from './types';

// The same components the desktop drawer shows, by the name a ticker chip carries
const BLOCKS: Record<TDetailKey, ComponentType<{date: string}>> = {
  weather: Weather,
  coming: ComingUp,
  about: AIInsightNotice,
  note: NoteSection,
};

const DetailBlock = ({date, kind}: TDetailBlockProps) => {
  const Block = BLOCKS[kind];

  return <Block date={date} />;
};

export default DetailBlock;
