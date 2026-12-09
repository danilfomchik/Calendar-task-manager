import {RefObject} from 'react';

import {TCalendarsNotice} from '@/pages/Calendars/CalendarsPreviewContext';

export type TUndoStatusProps = {
  notice: TCalendarsNotice | null;
  // the status line, which the page focuses after a delete so that Undo is the next Tab stop
  statusRef: RefObject<HTMLDivElement>;
  // below lg, the collapsed Calendars sheet's height (px), which the toast sits 12px above
  sheetPeek: number;
  onUndo: () => void;
  // the notice's time is up: hide it
  onDismiss: () => void;
};
