import ArrowLeft from '@/components/ui/icons/ArrowLeft';
import ArrowRight from '@/components/ui/icons/ArrowRight';
import {useCalendarsMonth} from '@/pages/Calendars/CalendarsMonthContext';
import {MONTH_SEGMENT_CLASS, TODAY_CURRENT_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';

// The page's own ‹ Today ›, Home's segmented hairline control in the same place at the header's end and at every
// width, for the month this page reads (never Home's); below lg a swipe on the grid steps the month too. In today's
// month Today reads as the current state (aria-disabled, so it keeps focus after the click that came here).
const MonthControl = () => {
  const {isCurrent, shift, goToToday} = useCalendarsMonth();

  return (
    <div role="group" aria-label="Month shown" className="flex shrink-0 items-stretch border border-line-strong">
      <button
        type="button"
        aria-label="Previous month"
        title="Previous month"
        className={cx(MONTH_SEGMENT_CLASS, 'flex border-r border-line-strong')}
        onClick={() => shift(-1)}>
        <ArrowLeft size="size-4" aria-hidden />
      </button>
      <button
        type="button"
        aria-disabled={isCurrent || undefined}
        className={cx(
          MONTH_SEGMENT_CLASS,
          'flex px-2 text-para-s md:px-3 aria-disabled:cursor-default aria-disabled:text-text-faint aria-disabled:hover:bg-transparent aria-disabled:hover:text-text-faint',
          TODAY_CURRENT_CLASS,
        )}
        onClick={isCurrent ? undefined : goToToday}>
        Today
      </button>
      <button
        type="button"
        aria-label="Next month"
        title="Next month"
        className={cx(MONTH_SEGMENT_CLASS, 'flex border-l border-line-strong')}
        onClick={() => shift(1)}>
        <ArrowRight size="size-4" aria-hidden />
      </button>
    </div>
  );
};

export default MonthControl;
