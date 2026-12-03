import {TDayConditions, TOpenMeteoDailyResponse} from './types';

const toNumber = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : null);

// First (only) day of an Open-Meteo daily response, or null when the core values are missing or the shape is off
export const parseConditions = (response: unknown): TDayConditions | null => {
  if (!response || typeof response !== 'object') return null;

  const {daily, current} = response as TOpenMeteoDailyResponse;

  if (!daily) return null;

  const temperatureMax = toNumber(daily.temperature_2m_max?.[0]);
  const temperatureMin = toNumber(daily.temperature_2m_min?.[0]);
  const weatherCode = toNumber(daily.weather_code?.[0]);

  if (temperatureMax === null || temperatureMin === null || weatherCode === null) return null;

  return {temperatureMax, temperatureMin, weatherCode, temperatureNow: toNumber(current?.temperature_2m)};
};
