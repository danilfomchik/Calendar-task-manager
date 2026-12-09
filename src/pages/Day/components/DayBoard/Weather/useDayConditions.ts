import {useGetDayConditionsQuery} from '@/redux/conditions/conditionsApi';
import {getConditionsSourceForToday} from '@/services/conditions/conditionsRange';
import {TDateKey} from '@/services/dateUtils';

import {useConditionsLocation} from './useConditionsLocation';

// The Viewed day's conditions for a summary outside the Conditions block (the phone Details sheet's strip):
// the same query as the block, so it shares its cache. It never asks the browser for a position (the block does that),
// and skips the request when no source covers the day or there is no location yet.
export const useDayConditions = (date: TDateKey) => {
  const source = getConditionsSourceForToday(date);
  const {location, isApproximate} = useConditionsLocation(false);
  const query = useGetDayConditionsQuery(
    {date, latitude: location?.latitude ?? 0, longitude: location?.longitude ?? 0, source: source ?? 'forecast'},
    {skip: !source || !location},
  );

  return {source, location, isApproximate, ...query};
};
