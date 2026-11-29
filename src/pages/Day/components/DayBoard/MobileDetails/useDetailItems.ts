import {useSelector} from 'react-redux';

import {useDayConditions} from '@/pages/Day/components/DayBoard/Weather/useDayConditions';
import {useAIInsights} from '@/redux/dateHolidaysGenerator/useAIInsights';
import {selectDayNote} from '@/redux/dayNotes/selectors';
import {formatTemperatureRange, formatWeatherReading} from '@/services/conditions/conditionsFormat';
import {formatDay, formatEventsCount, getTodayKey} from '@/services/dateUtils';
import {NOTHING_COMING_UP_TEXT} from '@/services/upcomingDays';

import {useComingUp} from '../useComingUp';
import {SUMMARY_TEXT} from './constants';
import {TDetailItem, TDetailStatus} from './types';

// The four blocks of the day's details as one-line summaries for the collapsed mobile forms. They read the same queries
// as the blocks (shared cache), so nothing is fetched twice.
export const useDetailItems = (date: string): TDetailItem[] => {
  const {source, data, isFetching: isWeatherFetching} = useDayConditions(date);
  const upcoming = useComingUp(date);
  const {isEnabled, insights, isError, isFetching: isAIFetching, isUninitialized: isAIIdle} = useAIInsights(date);
  const note = useSelector(selectDayNote(date));

  const temperature = data ? formatTemperatureRange(data) : null;
  const weatherReading = data ? formatWeatherReading(data, date === getTodayKey()) : null;
  const nextDay = upcoming[0];
  const holiday = !isError ? insights?.holiday?.name : undefined;
  const isAILoading = isEnabled && (isAIFetching || isAIIdle);
  const isAIFailed = !isAILoading && (isError || !insights);

  const weatherStatus: TDetailStatus = data ? 'filled' : isWeatherFetching ? 'loading' : 'unavailable';
  const aboutStatus: TDetailStatus = isAILoading
    ? 'loading'
    : isAIFailed
      ? 'unavailable'
      : holiday
        ? 'filled'
        : 'empty';
  const aboutShort: Record<TDetailStatus, string> = {
    loading: '',
    unavailable: SUMMARY_TEXT.none,
    // a short token, not the holiday name, which would clip in a quarter of a 320px row; DetailsSheet adds a marker
    filled: SUMMARY_TEXT.holiday,
    empty: SUMMARY_TEXT.plainDay,
  };
  const aboutLong: Record<TDetailStatus, string> = {
    loading: 'Loading',
    unavailable: 'AI insight unavailable',
    filled: holiday ?? '',
    empty: SUMMARY_TEXT.plainDay,
  };

  return [
    {
      key: 'weather',
      status: weatherStatus,
      summary: {
        // no spaces around the slash: "-12°/-5°" must fit a ~70px column at 320px
        short: temperature ? temperature.replace(' / ', '/') : SUMMARY_TEXT.none,
        long: weatherReading ?? (weatherStatus === 'loading' ? 'Loading' : 'Unavailable'),
      },
      isShown: source !== null,
    },
    {
      key: 'coming',
      status: upcoming.length ? 'filled' : 'empty',
      summary: {
        // "3d", the "Next" label gives the context
        short: upcoming.length ? `${upcoming.length}d` : SUMMARY_TEXT.noUpcoming,
        // the next day with events: "Tue 1 Dec · 4 events"
        long: nextDay
          ? `${formatDay(nextDay.date, 'compact')} · ${formatEventsCount(nextDay.count)}`
          : NOTHING_COMING_UP_TEXT,
      },
      isShown: true,
    },
    {
      key: 'about',
      status: aboutStatus,
      summary: {short: aboutShort[aboutStatus], long: aboutLong[aboutStatus]},
      isShown: isEnabled,
    },
    {
      key: 'note',
      status: note ? 'filled' : 'empty',
      summary: {
        short: note ? SUMMARY_TEXT.noteAdded : SUMMARY_TEXT.noteEmpty,
        // the first line; the row truncates with an ellipsis where it runs out
        long: note ? (note.split('\n').find(line => line.trim()) ?? '').trim().slice(0, 120) : 'No note',
      },
      isShown: true,
    },
  ];
};
