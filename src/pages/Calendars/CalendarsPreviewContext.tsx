import {ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';

import {TCalendarId, TDeletedCalendar} from '@/redux/myCalendars/types';

export type TDraftColor = {id: TCalendarId; color: string};

// The status line (UndoStatus): a calendar just deleted (with Undo), just restored, just created, or an Undo that
// could not be done and why
export type TCalendarsNotice =
  | {kind: 'deleted'; deleted: TDeletedCalendar}
  | {kind: 'restored'; name: string}
  | {kind: 'created'; id: TCalendarId}
  | {kind: 'refused'; message: string};

type TCalendarsPreviewProviderProps = {children: ReactNode};

type TPreviewValue = {
  // a colour being previewed for a calendar (the palette, the custom field), not yet saved
  draft: TDraftColor | null;
  setDraft: (draft: TDraftColor | null) => void;
  // the calendar just saved (rename, recolour, reorder): its caption reads "Saved" for 1.2s, its row highlights for
  // 600ms
  savedId: TCalendarId | null;
  highlightedId: TCalendarId | null;
  // `announce: false` for a save that is announced already (a reorder says where the calendar moved to); `caption:
  // false` for one the Undo status reports itself ("Restored “Work”."), so only the row highlights
  markSaved: (id: TCalendarId, options?: {announce?: boolean; caption?: boolean}) => void;
  // what the Undo status says, null while it is hidden
  notice: TCalendarsNotice | null;
  setNotice: (notice: TCalendarsNotice | null) => void;
};

const SAVED_CAPTION_MS = 1200;
const SAVED_HIGHLIGHT_MS = 600;

const PreviewContext = createContext<TPreviewValue | null>(null);

// The page's UI-only state (docs/design/calendars-page.md), nothing here is saved: the colour being previewed for a
// calendar, the calendar just saved (rename, recolour, reorder) for the "Saved" beat, and the Undo status.
export const CalendarsPreviewProvider = ({children}: TCalendarsPreviewProviderProps) => {
  const [draft, setDraft] = useState<TDraftColor | null>(null);

  const [savedId, setSavedId] = useState<TCalendarId | null>(null);
  const [highlightedId, setHighlightedId] = useState<TCalendarId | null>(null);
  const [savedMessage, setSavedMessage] = useState('');
  const [notice, setNotice] = useState<TCalendarsNotice | null>(null);
  const timers = useRef<number[]>([]);

  const markSaved = useCallback(
    (id: TCalendarId, {announce = true, caption = true}: {announce?: boolean; caption?: boolean} = {}) => {
      timers.current.forEach(window.clearTimeout);
      setSavedId(caption ? id : null);
      setHighlightedId(id);
      // a live region speaks only when its text changes, so a second save in a row alternates a no-break space
      if (announce) setSavedMessage(prev => (prev === 'Saved' ? 'Saved\u00A0' : 'Saved'));
      timers.current = [
        window.setTimeout(() => setHighlightedId(null), SAVED_HIGHLIGHT_MS),
        window.setTimeout(() => setSavedId(null), SAVED_CAPTION_MS),
      ];
    },
    [],
  );

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const value = useMemo(
    () => ({draft, setDraft, savedId, highlightedId, markSaved, notice, setNotice}),
    [draft, savedId, highlightedId, markSaved, notice],
  );

  return (
    <PreviewContext.Provider value={value}>
      {children}
      <p role="status" className="sr-only">
        {savedMessage}
      </p>
    </PreviewContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const usePreview = () => {
  const value = useContext(PreviewContext);

  if (!value) throw new Error('usePreview needs a CalendarsPreviewProvider');

  return value;
};

// A calendar's colour as the page shows it: the palette's draft while it previews one for this calendar, else its own
// eslint-disable-next-line react-refresh/only-export-components
export const useDisplayColor = (id: TCalendarId, color: string) => {
  const {draft} = usePreview();

  return draft?.id === id ? draft.color : color;
};
