import {PointerEvent, RefObject, useId, useState} from 'react';

import {usePreview} from '@/pages/Calendars/CalendarsPreviewContext';
import {moveCalendar} from '@/redux/myCalendars/myCalendarsSlice';
import {TCalendar} from '@/redux/myCalendars/types';
import {useAppDispatch} from '@/redux/store';

// Rows taking part in a drag carry this attribute, in list order, so they can be measured
export const CALENDAR_ROW_ATTRIBUTE = 'data-calendar-row';

type TRowBox = {middle: number; height: number};

type TDrag = {
  id: string;
  fromIndex: number;
  startY: number;
  deltaY: number;
  // the rows as they were when the drag started; the DOM is not reordered until the drop
  rows: TRowBox[];
};

export type TRowReorder = {
  // how far the row is shifted while another row, or this one, is dragged
  offsetY: number;
  isDragged: boolean;
  isDragging: boolean;
  position: number;
  total: number;
  hintId: string;
  handlers: {
    onPointerDown: (e: PointerEvent<HTMLElement>) => void;
    onPointerMove: (e: PointerEvent<HTMLElement>) => void;
    onPointerUp: (e: PointerEvent<HTMLElement>) => void;
    onPointerCancel: () => void;
    onLostPointerCapture: () => void;
  };
  // abandons a drag in progress (Esc), dropping the row back where it was
  cancelDrag: () => void;
  // one step up (-1) or down (1), from the keyboard
  moveBy: (step: -1 | 1) => void;
};

// Where the dragged row would land: after every other row whose middle its own middle has passed
const getTargetIndex = ({rows, fromIndex, deltaY}: TDrag) => {
  const middle = rows[fromIndex].middle + deltaY;

  return rows.filter((row, index) => index !== fromIndex && row.middle < middle).length;
};

// Reordering on the Calendars page, without a drag library. A drag follows the pointer (mouse, touch and pen alike,
// through pointer events with capture on the handle): the dragged row moves with it, the rows it passes slide to make
// room, and the new order is saved once, on drop. Only transforms change during a drag, so the handle keeps its
// pointer capture. From the keyboard a calendar moves one place at a time. Each move is announced through
// `announcement`, which the page puts in a live region.
export const useCalendarReorder = (calendars: TCalendar[], listRef: RefObject<HTMLUListElement | null>) => {
  const dispatch = useAppDispatch();
  const [drag, setDrag] = useState<TDrag | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const hintId = useId();
  const {markSaved} = usePreview();

  const total = calendars.length;
  const targetIndex = drag ? getTargetIndex(drag) : null;

  // A live region speaks only when its text changes, so the same message twice in a row gets a trailing no-break space
  const announce = (message: string) => setAnnouncement(prev => (prev === message ? `${message}\u00A0` : message));

  const move = (calendar: TCalendar, fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= total) {
      announce(`${calendar.name} is already ${toIndex < 0 ? 'first' : 'last'}`);
      return;
    }
    if (toIndex === fromIndex) return;

    dispatch(moveCalendar({id: calendar.id, toIndex}));
    markSaved(calendar.id, {announce: false});
    announce(`${calendar.name} moved to position ${toIndex + 1} of ${total}`);
  };

  const measureRows = (): TRowBox[] =>
    Array.from(listRef.current?.querySelectorAll<HTMLElement>(`[${CALENDAR_ROW_ATTRIBUTE}]`) ?? []).map(row => {
      const {top, height} = row.getBoundingClientRect();
      return {middle: top + height / 2, height};
    });

  const getOffsetY = (index: number) => {
    if (!drag || targetIndex === null) return 0;
    if (index === drag.fromIndex) return drag.deltaY;

    const draggedHeight = drag.rows[drag.fromIndex].height;
    if (drag.fromIndex < targetIndex && index > drag.fromIndex && index <= targetIndex) return -draggedHeight;
    if (targetIndex < drag.fromIndex && index >= targetIndex && index < drag.fromIndex) return draggedHeight;

    return 0;
  };

  const rowReorder = (calendar: TCalendar, index: number): TRowReorder => ({
    offsetY: getOffsetY(index),
    isDragged: drag?.id === calendar.id,
    isDragging: drag !== null,
    position: index + 1,
    total,
    hintId,
    handlers: {
      onPointerDown: e => {
        if (e.button !== 0 || drag) return;

        e.preventDefault();
        // preventDefault stops the press from focusing the handle, and Esc needs it focused to cancel
        e.currentTarget.focus();
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({id: calendar.id, fromIndex: index, startY: e.clientY, deltaY: 0, rows: measureRows()});
      },
      onPointerMove: e => {
        if (drag?.id !== calendar.id) return;

        const startY = drag.startY;
        setDrag(prev => prev && {...prev, deltaY: e.clientY - startY});
      },
      onPointerUp: () => {
        if (!drag || drag.id !== calendar.id) return;

        move(calendar, drag.fromIndex, getTargetIndex(drag));
        setDrag(null);
      },
      onPointerCancel: () => setDrag(null),
      // capture lost without a pointerup (the pointer left the window, the handle unmounted): nothing may stay stuck
      onLostPointerCapture: () => setDrag(null),
    },
    cancelDrag: () => setDrag(null),
    moveBy: step => {
      if (!drag) move(calendar, index, index + step);
    },
  });

  return {rowReorder, announcement, hintId};
};
