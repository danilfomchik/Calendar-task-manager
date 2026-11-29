import {useState} from 'react';

import {readPreference, writePreference} from '@/services/storage';
import {StorageKeys} from '@/types/types';

const readDrawerOpen = () => readPreference(StorageKeys.dayDrawerOpen, true) !== false;

// Whether the Day page's Details drawer is open, remembered across visits
export const useDrawerOpen = () => {
  const [isOpen, setIsOpen] = useState(readDrawerOpen);

  const toggleDrawer = () => {
    setIsOpen(prev => {
      writePreference(StorageKeys.dayDrawerOpen, !prev);

      return !prev;
    });
  };

  return {isOpen, toggleDrawer};
};
