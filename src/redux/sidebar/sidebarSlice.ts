import {createSlice} from '@reduxjs/toolkit';

import {SliceNames} from '../types';
import {TSidebarState} from './types';

const reducers = {
  setIsOpenSidebar: (state: TSidebarState, {payload}: {payload: boolean}) => {
    state.isOpen = payload;
  },
  onToggleSidebar: (state: TSidebarState) => {
    state.isOpen = !state.isOpen;
  },
};

const initialState: TSidebarState = {
  // open from lg (1024px), where it is a column rather than an overlay drawer, as SidebarScreenSync keeps it, so it
  // does not slide in or out on page load
  isOpen: typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches,
};

const sidebarSlice = createSlice({
  name: SliceNames.sidebarSlice,
  initialState,
  reducers,
});

export const {onToggleSidebar, setIsOpenSidebar} = sidebarSlice.actions;
export default sidebarSlice;
