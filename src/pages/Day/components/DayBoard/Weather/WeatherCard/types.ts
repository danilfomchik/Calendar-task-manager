import {TConditionsSource} from '@/redux/conditions/types';
import {TLocation} from '@/redux/location/types';
import {TDateKey} from '@/services/dateUtils';

export type TWeatherCardProps = {
  date: TDateKey;
  location: TLocation;
  source: TConditionsSource;
  isApproximate: boolean;
  onChangeLocation: () => void;
  focusChange: boolean;
};
