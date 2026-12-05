import {TDayConditions} from '@/redux/conditions/types';

// "−3°", with a true minus sign (a hyphen reads as a dash beside the figures); a value that rounds to zero is "0°"
export const formatTemperature = (value: number) => {
  const rounded = Math.round(value);

  return `${rounded < 0 ? '\u2212' : ''}${Math.abs(rounded)}°`;
};

// The day's range low first, "−4°/3°" (no spaces, so it fits the phone chip; `separator` " to " only for a spoken
// reading), or a single "0°" when the low and high round to the same value
export const formatTemperatureRange = ({temperatureMax, temperatureMin}: TDayConditions, separator = '/') => {
  const low = formatTemperature(temperatureMin);
  const high = formatTemperature(temperatureMax);

  return low === high ? low : `${low}${separator}${high}`;
};

// The temperature now when the day is today and the answer has one, else null
export const getTemperatureNow = ({temperatureNow}: TDayConditions, isToday: boolean) =>
  isToday && temperatureNow !== null ? formatTemperature(temperatureNow) : null;

// The one-line Weather reading's figures (a folded drawer block, beside the sky glyph): the temperature now today,
// "−3°", and the range on other days, "−4°/2°". The sky is not named here: the glyph shows it and the
// accessible reading adds its label.
export const formatWeatherReading = (data: TDayConditions, isToday: boolean) =>
  getTemperatureNow(data, isToday) ?? formatTemperatureRange(data);

// "50.45° N" and "30.52° E", to tell same-name cities apart
export const formatCoordinates = (latitude: number, longitude: number) => ({
  latitude: `${Math.abs(latitude).toFixed(2)}° ${latitude >= 0 ? 'N' : 'S'}`,
  longitude: `${Math.abs(longitude).toFixed(2)}° ${longitude >= 0 ? 'E' : 'W'}`,
});
