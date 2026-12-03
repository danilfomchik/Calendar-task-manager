import {useState} from 'react';

// The same array back while it holds the same keys in the same order, so a list derived on every render can feed a
// memo without rerunning it. Adjusts state during render (React's pattern for deriving from the previous render).
export const useStableKeys = <TKey extends string>(keys: TKey[]): TKey[] => {
  const [stable, setStable] = useState(keys);
  const isSame = stable.length === keys.length && stable.every((key, i) => key === keys[i]);

  if (!isSame) setStable(keys);

  return isSame ? stable : keys;
};
