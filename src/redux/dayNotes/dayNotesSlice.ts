import {PayloadAction, createSlice} from '@reduxjs/toolkit';

import {SliceNames} from '../types';
import {TDayNotesState, TSetDayNotePayload} from './types';

// Saved notes are loaded by loadPreloadedState (redux/hydration.ts), not here
const initialState: TDayNotesState = {
  notesByDate: {},
};

const dayNotesSlice = createSlice({
  name: SliceNames.dayNotesSlice,
  initialState,
  reducers: {
    // An emptied (blank) note is removed rather than stored
    setDayNote: (state, action: PayloadAction<TSetDayNotePayload>) => {
      const {date, text} = action.payload;

      if (text.trim()) {
        state.notesByDate[date] = text;
      } else {
        delete state.notesByDate[date];
      }
    },
  },
});

export const {setDayNote} = dayNotesSlice.actions;
export default dayNotesSlice;
