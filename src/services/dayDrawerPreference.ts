import {readPreference, writePreference} from '@/services/storage';
import {StorageKeys} from '@/types/types';

// Whether the Day page's Details drawer was last left open (open by default). Outside the Day page so the Day page
// skeleton, which loads before the Day chunk, lays out the drawer the way the page will.
export const readDrawerOpen = () => readPreference(StorageKeys.dayDrawerOpen, true) !== false;

export const writeDrawerOpen = (isOpen: boolean) => writePreference(StorageKeys.dayDrawerOpen, isOpen);
