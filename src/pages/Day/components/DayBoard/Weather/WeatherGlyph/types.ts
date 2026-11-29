import {TSkyKind} from '@/services/conditions/weatherCode';

export type TWeatherGlyphProps = {kind: Exclude<TSkyKind, 'night'>};
