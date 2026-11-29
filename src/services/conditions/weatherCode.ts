type TWeatherDescription = {label: string};

// WMO 4677 codes Open-Meteo returns in weather_code (the most severe condition of the day)
const WEATHER_CODES: Record<number, TWeatherDescription> = {
  0: {label: 'Clear sky'},
  1: {label: 'Mainly clear'},
  2: {label: 'Partly cloudy'},
  3: {label: 'Overcast'},
  45: {label: 'Fog'},
  48: {label: 'Rime fog'},
  51: {label: 'Light drizzle'},
  53: {label: 'Drizzle'},
  55: {label: 'Dense drizzle'},
  56: {label: 'Freezing drizzle'},
  57: {label: 'Freezing drizzle'},
  61: {label: 'Light rain'},
  63: {label: 'Rain'},
  65: {label: 'Heavy rain'},
  66: {label: 'Freezing rain'},
  67: {label: 'Freezing rain'},
  71: {label: 'Light snow'},
  73: {label: 'Snow'},
  75: {label: 'Heavy snow'},
  77: {label: 'Snow grains'},
  80: {label: 'Light showers'},
  81: {label: 'Showers'},
  82: {label: 'Violent showers'},
  85: {label: 'Snow showers'},
  86: {label: 'Heavy snow showers'},
  95: {label: 'Thunderstorm'},
  96: {label: 'Thunderstorm, hail'},
  99: {label: 'Thunderstorm, hail'},
};

const UNKNOWN: TWeatherDescription = {label: 'Unknown'};

export const describeWeatherCode = (code: number): TWeatherDescription => WEATHER_CODES[code] ?? UNKNOWN;

// Which Sky scene stands for a WMO code; 'night' is the scene for when there is no weather yet
export type TSkyKind = 'clear' | 'partly' | 'overcast' | 'fog' | 'rain' | 'snow' | 'storm' | 'night';

export type TWeatherSkyKind = Exclude<TSkyKind, 'night'>;

const SKY_KIND_CODES: [number[], TWeatherSkyKind][] = [
  [[0, 1], 'clear'],
  [[2], 'partly'],
  [[3], 'overcast'],
  [[45, 48], 'fog'],
  [[51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82], 'rain'],
  [[71, 73, 75, 77, 85, 86], 'snow'],
  [[95, 96, 99], 'storm'],
];

// Flattened to code → kind so a lookup is a single get (array keys can't be looked up by value)
const SKY_KIND_BY_CODE = new Map<number, TWeatherSkyKind>(
  SKY_KIND_CODES.flatMap(([codes, kind]) => codes.map((code): [number, TWeatherSkyKind] => [code, kind])),
);

export const getSkyKind = (code: number): TWeatherSkyKind => SKY_KIND_BY_CODE.get(code) ?? 'overcast';
