import CalendarIcon from '@/components/ui/icons/CalendarIcon';
import NoteIcon from '@/components/ui/icons/NoteIcon';
import SparkleIcon from '@/components/ui/icons/SparkleIcon';
import WeatherGlyph from '@/pages/Day/components/DayBoard/Weather/WeatherGlyph';
import {cx} from '@/services/utils';

import {TDetailIconProps} from './types';

// A detail's mark in the Details sheet strip, shared by the Detail chips and the lead block: the sky glyph, a calendar
// page, the AI sparkle (info blue for a holiday) or the note (faint by its "No note" while the day has none, never a
// pencil, which read as an add action beside Quick add). Decorative: the button around it carries the spoken reading.
const DetailIcon = ({item, className, isMarkAlways}: TDetailIconProps) => {
  const iconClass = cx('size-5 shrink-0', className);

  switch (item.key) {
    case 'weather':
      if (item.glyph) return <WeatherGlyph kind={item.glyph.sky} size="sm" />;
      return isMarkAlways ? <WeatherGlyph kind="overcast" size="sm" /> : <span aria-hidden className="size-4" />;
    case 'comingUp':
      return <CalendarIcon aria-hidden className={iconClass} />;
    case 'aboutThisDay':
      return <SparkleIcon aria-hidden className={cx(iconClass, item.status === 'filled' && 'text-info')} />;
    case 'note':
      return <NoteIcon aria-hidden className={iconClass} />;
  }
};

export default DetailIcon;
