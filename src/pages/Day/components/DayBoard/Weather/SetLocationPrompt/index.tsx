import {TGeolocationStatus} from '@/redux/location/types';
import {HAIRLINE_CONTROL_CLASS} from '@/services/styles';

import WeatherFrame from '../WeatherFrame';
import {GEOLOCATION_FAILURE_TEXT} from '../geolocationFailureText';
import {TSetLocationPromptProps} from './types';

const LOCATION_STATUS_TEXT: Partial<Record<TGeolocationStatus, string>> = {
  denied: 'Location access is off.',
  idle: 'Still waiting for your location.',
  pending: 'Still waiting for your location.',
};

// No location and no time-zone guess: the gate has nothing to read yet, so it asks for a city
const SetLocationPrompt = ({geolocationStatus, geolocationFailure, onClick, autoFocus}: TSetLocationPromptProps) => (
  <WeatherFrame>
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="flex flex-col gap-1">
        <p className="text-h6">No location yet</p>
        <p className="max-w-prose text-para-s text-text-muted">
          Choose a city to see the weather for this day.{' '}
          {(geolocationFailure && GEOLOCATION_FAILURE_TEXT[geolocationFailure]) ??
            LOCATION_STATUS_TEXT[geolocationStatus] ??
            'Your location isn’t available.'}
        </p>
      </div>
      <button type="button" autoFocus={autoFocus} onClick={onClick} className={HAIRLINE_CONTROL_CLASS}>
        Set location
      </button>
    </div>
  </WeatherFrame>
);

export default SetLocationPrompt;
