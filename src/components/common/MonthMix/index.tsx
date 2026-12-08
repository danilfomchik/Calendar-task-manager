import {calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import {TMonthMixProps} from './types';

// Month mix (GLOSSARY.md): a month's events split by calendar, one segment per calendar with events, as wide as its
// count; No-calendar events take the last segment, as in the Calendar mix. A month with no events shows an empty track
// in its place, so what sits around it never moves. `outlinedId` rings one segment in ink (the Calendars sheet's picked
// calendar). Decorative: the entries listed with it state their own counts.
const MonthMix = ({entries, counts, outlinedId, title, className}: TMonthMixProps) => {
  const shown = entries.filter(({id}) => (counts[id] ?? 0) > 0);

  return (
    <div aria-hidden title={title} className={cx('flex', className)}>
      {shown.length === 0 && <span className="h-full flex-1 bg-chip" />}
      {shown.map(({id, color}) => (
        <span
          key={id}
          style={{...calendarColorStyle(color), flexGrow: counts[id]}}
          className={cx(
            'h-full basis-0 bg-(--calendar-color)',
            id === outlinedId && 'ring-1 ring-text ring-offset-1 ring-offset-surface-overlay',
          )}
        />
      ))}
    </div>
  );
};

export default MonthMix;
