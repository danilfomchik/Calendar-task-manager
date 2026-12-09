import {useEffect, useState} from 'react';

// How long the skeleton waits for the device position before offering "Set location". The browser's own
// timeout only starts once the permission prompt is answered, so an ignored prompt would otherwise keep the
// skeleton up for good. The device position still wins if it arrives later.
const DEVICE_LOCATION_WAIT_MS = 4000;

// Whether the wait is over; stays false while `isWaiting` is false
export const useDeviceLocationWait = (isWaiting: boolean) => {
  const [hasWaitedTooLong, setHasWaitedTooLong] = useState(false);

  useEffect(() => {
    if (!isWaiting) return;

    const timeoutId = window.setTimeout(() => setHasWaitedTooLong(true), DEVICE_LOCATION_WAIT_MS);

    return () => window.clearTimeout(timeoutId);
  }, [isWaiting]);

  return hasWaitedTooLong;
};
