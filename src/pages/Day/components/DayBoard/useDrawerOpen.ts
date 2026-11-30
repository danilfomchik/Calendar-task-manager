import {useState} from 'react';

import {readDrawerOpen, writeDrawerOpen} from '@/services/dayDrawerPreference';

// Whether the Day page's Details drawer is open, remembered across visits
export const useDrawerOpen = () => {
  const [isOpen, setIsOpen] = useState(readDrawerOpen);

  const toggleDrawer = () => {
    setIsOpen(prev => {
      writeDrawerOpen(!prev);

      return !prev;
    });
  };

  return {isOpen, toggleDrawer};
};
