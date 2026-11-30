import {useState} from 'react';

import {TPlace} from '@/redux/conditions/types';
import {requestDeviceLocation, setLocation} from '@/redux/location/locationSlice';
import {TGeolocationFailure} from '@/redux/location/types';
import {useAppDispatch} from '@/redux/store';
import {getConditionsSourceForToday} from '@/services/conditions/conditionsRange';

import {useKeepingAction} from '../DrawerSlotContext';
import LocationSearch from './LocationSearch';
import SetLocationPrompt from './SetLocationPrompt';
import WeatherCard from './WeatherCard';
import WeatherSkeleton from './WeatherSkeleton';
import {TWeatherProps} from './types';
import {useConditionsLocation} from './useConditionsLocation';
import {useDeviceLocationWait} from './useDeviceLocationWait';

// Weather: the sky and temperatures for the Viewed day at the user's location, else at an Approximate location
// near the browser's time zone. Absent outside Open-Meteo's range. Only with neither (an unknown time zone, and no
// position within the device-location wait) does it show a "Set location" prompt that opens a city search; a picked
// city is persisted and can be changed from the gate's header.
const Weather = ({date}: TWeatherProps) => {
  const dispatch = useAppDispatch();
  const source = getConditionsSourceForToday(date);
  const {location, isApproximate, geolocationStatus, geolocationFailure} = useConditionsLocation(source !== null);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const isWaitingForDevice =
    source !== null && !location && (geolocationStatus === 'pending' || geolocationStatus === 'idle');
  const hasWaitedTooLong = useDeviceLocationWait(isWaitingForDevice);

  // the search is taller than the card: opening it keeps Weather open in the drawer, the other blocks make room
  const openSearch = useKeepingAction(() => setIsSearching(true));
  const closeSearch = () => {
    setIsSearching(false);
    setHasSearched(true);
  };
  const pickPlace = ({name, region, latitude, longitude}: TPlace) => {
    dispatch(setLocation({latitude, longitude, name: region ? `${name}, ${region}` : name, source: 'city'}));
    closeSearch();
  };

  // The user asking the browser again; resolves to why it failed, or null once the position is saved
  const locateDevice = async (): Promise<TGeolocationFailure | null> => {
    const result = await dispatch(requestDeviceLocation({force: true}));

    if (requestDeviceLocation.fulfilled.match(result)) {
      closeSearch();

      return null;
    }

    return result.payload?.failure ?? 'no-fix';
  };

  if (!source) return null;

  if (isSearching) {
    return <LocationSearch onPick={pickPlace} onLocateDevice={locateDevice} onCancel={closeSearch} />;
  }

  if (location) {
    return (
      <WeatherCard
        date={date}
        location={location}
        source={source}
        isApproximate={isApproximate}
        onChangeLocation={openSearch}
        focusChange={hasSearched}
      />
    );
  }

  if (isWaitingForDevice && !hasWaitedTooLong) return <WeatherSkeleton />;

  return (
    <SetLocationPrompt
      geolocationStatus={geolocationStatus}
      geolocationFailure={geolocationFailure}
      onClick={openSearch}
      autoFocus={hasSearched}
    />
  );
};

export default Weather;
