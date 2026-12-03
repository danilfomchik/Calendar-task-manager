import {useCallback} from 'react';

import {useTransientValue} from './useTransientValue';

// A flag that lowers itself `ms` after it was raised; raising it again while up restarts the wait.
// Returns [isRaised, raise, lower].
export const useTransientFlag = (ms: number): [boolean, () => void, () => void] => {
  // each raise sets a new id, so a raise while up restarts the wait
  const [raisedId, setRaisedId] = useTransientValue<number>(ms);

  const raise = useCallback(() => setRaisedId(id => (id ?? 0) + 1), [setRaisedId]);
  const lower = useCallback(() => setRaisedId(null), [setRaisedId]);

  return [raisedId !== null, raise, lower];
};
