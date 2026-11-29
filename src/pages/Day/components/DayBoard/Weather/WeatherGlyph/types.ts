import {TWeatherSkyKind} from '@/services/conditions/weatherCode';

export type TWeatherGlyphProps = {
  kind: TWeatherSkyKind;
  // 'sm' sits inline in a folded drawer header, at the caption's height
  size?: 'md' | 'sm';
};
