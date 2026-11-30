import {ReactNode} from 'react';

import CalendarIcon from '@/components/ui/icons/CalendarIcon';
import EditIcon from '@/components/ui/icons/EditIcon';
import NoteIcon from '@/components/ui/icons/NoteIcon';
import SparkleIcon from '@/components/ui/icons/SparkleIcon';
import WeatherGlyph from '@/pages/Day/components/DayBoard/Weather/WeatherGlyph';
import {TDetailItem} from '@/pages/Day/components/DayBoard/types';
import {cx} from '@/services/utils';

const ICON_CLASS = 'size-5';

// A Detail chip's mark, over its caption (`summary.short`): the sky glyph, a calendar page, the AI sparkle (info blue
// for a holiday) or the note, which turns into the edit pencil ("Add") while the day has none
export const chipIcon = (item: TDetailItem): ReactNode => {
  switch (item.key) {
    case 'weather':
      return item.glyph ? <WeatherGlyph kind={item.glyph.sky} size="sm" /> : <span aria-hidden className="size-4" />;
    case 'comingUp':
      return <CalendarIcon aria-hidden className={ICON_CLASS} />;
    case 'aboutThisDay':
      return <SparkleIcon aria-hidden className={cx(ICON_CLASS, item.status === 'filled' && 'text-info')} />;
    case 'note':
      return item.status === 'filled' ? (
        <NoteIcon aria-hidden className={ICON_CLASS} />
      ) : (
        <EditIcon aria-hidden className={ICON_CLASS} />
      );
  }
};
