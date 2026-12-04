import moment from 'moment';
import {useSelector} from 'react-redux';

import {describeAIFailure} from '@/components/common/HolidayLine/describeAIFailure';
import {useDayConditions} from '@/pages/Day/components/DayBoard/Weather/useDayConditions';
import {useAIInsights} from '@/redux/dateHolidaysGenerator/useAIInsights';
import {selectDayNote} from '@/redux/dayNotes/selectors';
import {formatTemperatureRange, formatWeatherReading} from '@/services/conditions/conditionsFormat';
import {describeWeatherCode, getSkyKind} from '@/services/conditions/weatherCode';
import {DAY_SHORT_FORMAT, TDateKey, formatDay, formatEventsCount, getTodayKey} from '@/services/dateUtils';

import {SUMMARY_TEXT} from './MobileDetails/constants';
import {NOTHING_COMING_UP_TEXT} from './constants';
import {TDetailItem, TDetailStatus} from './types';
import {useBoardEvents} from './useBoardEvents';
import {useComingUp} from './useComingUp';

// The four blocks of the day's details as one-line readings, for the phone Details sheet and the folded drawer
// blocks. They read the same queries as the blocks (shared cache), so nothing is fetched twice. On a free day Coming up
// is not shown in either: the board itself leads on to the Next event and After that, so the upcoming days are listed
// once, on the board.
export const useDetailItems = (date: TDateKey): TDetailItem[] => {
  const isFreeDay = useBoardEvents(date).length === 0;
  const {source, location, data, isFetching: isWeatherFetching} = useDayConditions(date);
  const upcoming = useComingUp(date);
  const {isEnabled, insights, failure, isFetching: isAIFetching, isUninitialized: isAIIdle} = useAIInsights(date);
  const note = useSelector(selectDayNote(date));

  // no spaces around the slash: "−12°/−5°" must fit a ~64px chip at 320px
  const temperature = data ? formatTemperatureRange(data, '/') : null;
  const weatherFigures = data ? formatWeatherReading(data, date === getTodayKey()) : null;
  // the spoken reading keeps the whole day even where the glyph shows only the temperature now: "Overcast, −3° now,
  // −4° to −1°" today, "Overcast, −4° to −1°" on other days
  const weatherRange = data ? formatTemperatureRange(data, ' to ') : null;
  const sky = data ? describeWeatherCode(data.weatherCode).label : null;
  const weatherReading = data
    ? [sky, weatherFigures === weatherRange ? null : `${weatherFigures} now`, weatherRange].filter(Boolean).join(', ')
    : null;
  const nextDay = upcoming[0];
  const nextDayMoment = nextDay ? moment(nextDay.date) : null;
  const nextDayShort = nextDayMoment?.format(DAY_SHORT_FORMAT) ?? null;
  const holiday = !failure ? insights?.holiday?.name : undefined;
  const isAILoading = isEnabled && (isAIFetching || isAIIdle);
  const aiFailure = !isAILoading && failure ? describeAIFailure(failure) : null;

  const weatherStatus: TDetailStatus = data ? 'filled' : isWeatherFetching ? 'loading' : 'unavailable';
  const aboutStatus: TDetailStatus = isAILoading ? 'loading' : aiFailure ? 'unavailable' : holiday ? 'filled' : 'empty';
  // a chip's word, not the holiday name, which would clip in a ~64px chip; the chip's Sparkle turns blue for a holiday
  const aboutShort: Record<TDetailStatus, string> = {
    loading: SUMMARY_TEXT.loading,
    unavailable: SUMMARY_TEXT.about,
    filled: SUMMARY_TEXT.holiday,
    empty: SUMMARY_TEXT.about,
  };
  const aboutLong: Record<TDetailStatus, string> = {
    loading: SUMMARY_TEXT.loading,
    // why: "Couldn’t load", "Unavailable" (a Retry failed too), "Limit reached", "Not set up"
    unavailable: aiFailure?.reading ?? '',
    filled: holiday ?? '',
    empty: SUMMARY_TEXT.noHoliday,
  };

  return [
    {
      key: 'weather',
      status: weatherStatus,
      summary: {
        short: temperature ?? (weatherStatus === 'loading' ? SUMMARY_TEXT.loading : SUMMARY_TEXT.none),
        // without a forecast, why: no location yet (the request is skipped; the block offers Set location) or it failed
        long:
          weatherReading ??
          (weatherStatus === 'loading'
            ? SUMMARY_TEXT.loading
            : location
              ? 'Couldn’t load the forecast'
              : 'No location set'),
      },
      glyph: data && weatherFigures ? {sky: getSkyKind(data.weatherCode), figures: weatherFigures} : undefined,
      figure: data && weatherFigures ? {value: weatherFigures, meaning: sky ?? ''} : undefined,
      isShown: source !== null,
    },
    {
      key: 'comingUp',
      status: upcoming.length ? 'filled' : 'empty',
      summary: {
        // the next day with events, "4 Dec": the "Next" label gives the context, and it is the date the long reading
        // and the Coming up block lead with (a count of days read as "in N days")
        short: nextDayShort ?? SUMMARY_TEXT.noUpcoming,
        // the next day with events: "Tue 1 Dec · 4 events"
        long: nextDay
          ? `${formatDay(nextDay.date, 'compact')} · ${formatEventsCount(nextDay.count)}`
          : NOTHING_COMING_UP_TEXT,
      },
      figure:
        nextDay && nextDayMoment && nextDayShort
          ? {
              value: nextDayShort,
              meaning: `${nextDayMoment.format('ddd')} · ${formatEventsCount(nextDay.count)}`,
            }
          : undefined,
      isShown: !isFreeDay,
    },
    {
      key: 'aboutThisDay',
      status: aboutStatus,
      summary: {short: aboutShort[aboutStatus], long: aboutLong[aboutStatus]},
      isShown: isEnabled,
      isQuiet: Boolean(aiFailure?.isQuiet),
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
