import {useState} from 'react';

const DRAWER_KEY = 'dayAsideOpen';

const readDrawerOpen = () => {
  try {
    return localStorage.getItem(DRAWER_KEY) !== 'false';
  } catch {
    return true;
  }
};

// Whether the Day page's details drawer is open, remembered across visits
export const useDrawerOpen = () => {
  const [isOpen, setIsOpen] = useState(readDrawerOpen);

  const toggleDrawer = () => {
    setIsOpen(prev => {
      try {
        localStorage.setItem(DRAWER_KEY, String(!prev));
      } catch {
        // storage unavailable: the choice just lasts for this visit
      }

      return !prev;
    });
  };

  return {isOpen, toggleDrawer};
};
