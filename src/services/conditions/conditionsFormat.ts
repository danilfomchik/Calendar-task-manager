import {TDayConditions} from '@/redux/conditions/types';

export const formatTemperature = (value: number) => `${Math.round(value)}°`;

// "3° / -2°", or a single "0°" when the high and low round to the same value
export const formatTemperatureRange = ({temperatureMax, temperatureMin}: TDayConditions) => {
  const high = formatTemperature(temperatureMax);
  const low = formatTemperature(temperatureMin);

  return high === low ? high : `${high} / ${low}`;
};

// The temperature now when the day is today and the answer has one, else null
export const getTemperatureNow = ({temperatureNow}: TDayConditions, isToday: boolean) =>
  isToday && temperatureNow !== null ? formatTemperature(temperatureNow) : null;

// The one-line Weather reading for summaries (a folded drawer block, the Details sheet): "8° now · 11° / 3°" today,
// "11° / 3°" on other days
export const formatWeatherReading = (data: TDayConditions, isToday: boolean) => {
  const now = getTemperatureNow(data, isToday);
  const range = formatTemperatureRange(data);

  return now ? `${now} now · ${range}` : range;
};

// "50.45° N" and "30.52° E", to tell same-name cities apart
export const formatCoordinates = (latitude: number, longitude: number) => ({
  latitude: `${Math.abs(latitude).toFixed(2)}° ${latitude >= 0 ? 'N' : 'S'}`,
  longitude: `${Math.abs(longitude).toFixed(2)}° ${longitude >= 0 ? 'E' : 'W'}`,
});
