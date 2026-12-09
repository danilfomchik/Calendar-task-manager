import {TGeolocationFailure, TGeolocationStatus} from '@/redux/location/types';

export type TSetLocationPromptProps = {
  geolocationStatus: TGeolocationStatus;
  geolocationFailure: TGeolocationFailure | null;
  onClick: () => void;
  autoFocus: boolean;
};
