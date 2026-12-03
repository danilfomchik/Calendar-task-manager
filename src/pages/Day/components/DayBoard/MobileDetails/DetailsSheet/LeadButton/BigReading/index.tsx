import DetailIcon from '@/pages/Day/components/DayBoard/MobileDetails/DetailsSheet/DetailIcon';
import {NOTHING_COMING_UP_TEXT} from '@/pages/Day/components/DayBoard/constants';

import {TBigReadingProps} from './types';

const FIGURE_CLASS = 'shrink-0 font-headline text-[1.75rem] leading-none font-extrabold tabular-nums text-text';
const MEANING_CLASS = 'truncate text-para-m text-text-muted';
const FAINT_CLASS = 'truncate text-para-m text-text-faint';

// The lead block's reading on one line, large enough to read at a glance: figures in the Headline face, then what they
// mean ("27 Nov · Fri · 3 events", "☀ −5° Overcast"), and in words what an empty block holds. Decorative: the lead
// button carries the spoken reading.
const BigReading = ({item}: TBigReadingProps) => {
  if (item.status === 'loading') return <span className="h-4 w-28 animate-pulse bg-line progress-pulse" />;

  switch (item.key) {
    case 'weather':
      // pickLead never leads with a Weather that has no forecast, so this only narrows the types; the reason ("Couldn’t
      // load the forecast", "No location set") is in `summary.long`, shown in the folded Weather block
      if (!item.glyph || !item.figure) return <span className={FAINT_CLASS}>{item.summary.long}</span>;
      return (
        <>
          <DetailIcon item={item} />
          <span className={FIGURE_CLASS}>{item.figure.value}</span>
          <span className={MEANING_CLASS}>{item.figure.meaning}</span>
        </>
      );
    case 'comingUp':
      if (!item.figure) return <span className={MEANING_CLASS}>{NOTHING_COMING_UP_TEXT}</span>;
      return (
        <>
          <span className={FIGURE_CLASS}>{item.figure.value}</span>
          <span className={MEANING_CLASS}>{item.figure.meaning}</span>
        </>
      );
    case 'aboutThisDay':
      if (item.status === 'filled') {
        return (
          <>
            <DetailIcon item={item} />
            <span className="truncate text-para-m font-semibold text-text">{item.summary.long}</span>
          </>
        );
      }
      // unavailable: why ("Limit reached"); empty: "No holiday on this day"
      return <span className={item.status === 'unavailable' ? FAINT_CLASS : MEANING_CLASS}>{item.summary.long}</span>;
    case 'note':
      return (
        <>
          <DetailIcon item={item} className="text-text-muted" />
          {item.status === 'filled' ? (
            <span className="truncate text-para-m text-text">{item.summary.long}</span>
          ) : (
            <span className={MEANING_CLASS}>Add a note</span>
          )}
        </>
      );
  }
};

export default BigReading;
