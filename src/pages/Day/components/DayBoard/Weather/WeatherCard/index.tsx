import BlockAction from '@/pages/Day/components/DayBoard/DrawerBlock/BlockAction';
import {useRetry} from '@/pages/Day/components/DayBoard/useRetry';
import {useGetDayConditionsQuery, useGetPlaceNameQuery} from '@/redux/conditions/conditionsApi';
import {formatTemperature, getTemperatureNow} from '@/services/conditions/conditionsFormat';
import {describeWeatherCode, getSkyKind} from '@/services/conditions/weatherCode';
import {getTodayKey} from '@/services/dateUtils';

import WeatherFrame from '../WeatherFrame';
import WeatherGlyph from '../WeatherGlyph';
import WeatherSkeleton from '../WeatherSkeleton';
import {TWeatherCardProps} from './types';

// The Viewed day's conditions at the location, laid out like a phone's weather. Today: the sky glyph beside the
// temperature now, the sky in words under it, then High and Low. Other days (no temperature now): the glyph beside
// the sky in words, with High and Low under it. The header names the place (the city only, with "approx." for a time-zone guess) beside Change;
// a failed request keeps Change, since a bad location can be the cause.
const WeatherCard = ({date, location, source, isApproximate, onChangeLocation, focusChange}: TWeatherCardProps) => {
  const {latitude, longitude} = location;
  const {data, isFetching, isError, refetch} = useGetDayConditionsQuery({date, latitude, longitude, source});
  const {isRetrying, retry} = useRetry(refetch);
  // A device position has no name of its own: look the city up (the readings show meanwhile)
  const {data: placeName} = useGetPlaceNameQuery({latitude, longitude}, {skip: location.source !== 'device'});

  if (isFetching && !isRetrying) return <WeatherSkeleton />;

  const name = location.name ?? placeName ?? null;
  const city = name?.split(', ')[0] ?? null;
  const fullName = name && isApproximate ? `Near ${name} · approximate` : name;

  const change = (
    <BlockAction
      autoFocus={focusChange}
      onClick={onChangeLocation}
      label={fullName ? `Change location (${fullName})` : 'Change location'}>
      Change
    </BlockAction>
  );
  const place = city && isApproximate ? `${city} · approx.` : city;

  if (isError || !data) {
    return (
      <WeatherFrame place={place} action={change}>
        <div role="status" className="flex min-h-11 items-center justify-between gap-3 md:min-h-8">
          <span className="min-w-0 flex-1 text-para-s text-danger">Couldn’t load conditions</span>
          {isRetrying && <span className="sr-only">Retrying</span>}
          <BlockAction onClick={retry} isDisabled={isRetrying}>
            {isRetrying ? 'Retrying…' : 'Retry'}
          </BlockAction>
        </div>
      </WeatherFrame>
    );
  }

  const now = getTemperatureNow(data, date === getTodayKey());
  const high = formatTemperature(data.temperatureMax);
  const low = formatTemperature(data.temperatureMin);
  const sky = describeWeatherCode(data.weatherCode).label;

  const range = (
    <p className="text-para-s text-text-muted tabular-nums">
      High <span className="text-text">{high}</span>
      <span aria-hidden className="text-text-faint">
        {' '}
        ·{' '}
      </span>
      <span className="sr-only">, </span>
      Low <span className="text-text">{low}</span>
    </p>
  );

  // The glyph is decorative; the words name the sky
  return (
    <WeatherFrame place={place} action={change}>
      {now ? (
        // today, as a phone's weather reads: the glyph beside the temperature now, the sky in words, then the range
        <div className="flex flex-col">
          <p className="flex items-center gap-3">
            <WeatherGlyph kind={getSkyKind(data.weatherCode)} />
            <span className="text-figure-lg font-headline tabular-nums">
              <span className="sr-only">Now </span>
              {now}
            </span>
          </p>
          <p className="mt-2 text-para-m text-text">{sky}</p>
          {range}
        </div>
      ) : (
        // other days have no temperature now: the glyph beside the sky in words, with the range under it
        <div className="flex items-center gap-3">
          <WeatherGlyph kind={getSkyKind(data.weatherCode)} />
          <div className="flex min-w-0 flex-col">
            <p className="text-para-l text-text">{sky}</p>
            {range}
          </div>
        </div>
      )}
    </WeatherFrame>
  );
};

export default WeatherCard;
