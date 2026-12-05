# Calendars page

The page at `/calendars` (`src/pages/Calendars`), opened from "Manage calendars" under My calendars, where calendars are made and changed. Terms as in `GLOSSARY.md` (**Calendar**, **Calendars page**, **No-calendar event**); the system rules are in `overview.md`.

## Layout

- The app's sidebar stays; the page's controls row is built like the Day page's Masthead row (sidebar toggle, then "Back to month", which returns Home to the month and selection it had).
- Below it, one column up to `max-w-2xl`: the `h1` "Calendars", one line saying how editing works, then the list. Rows are hairline-ruled, square, 56px tall on phones and 48px from `md`, with no cards.
- Each row, left to right: the **swatch** (the Calendar dot in a 44px / 36px square button), the **name** (a full-width button that turns into a text field in place), the **all-time event count** ("3 events", caption, faint). Slots for the drag handle (left of the swatch) and the delete control (right of the count) are left for the reorder and delete tickets.
- After the calendars: "+ New calendar", then, only while No-calendar events exist, a read-only "No calendar" row (ink dot, muted name, count). With no calendars the list is preceded by "No calendars yet".

## Editing in place

- Clicking a name swaps it for a text field with the text selected. Enter or leaving the field saves; Esc abandons. There is no Save button.
- A refused name (empty, or used by another calendar ignoring case and surrounding spaces) is not saved: the row goes back to the previous name and a rose line with a warning icon under it says why ("“Health” is already a calendar. Kept “Work”."). The line is a polite live region and is tied to the name button with `aria-describedby`.
- "+ New calendar" becomes a focused name field beside the dot of the colour the calendar will get. Enter or leaving it creates the calendar at the end of the list. A refused name on Enter keeps the field open with the reason; leaving an empty field just closes it.
- Focus returns to the name button (or "+ New calendar") after Enter or Esc; after a blur it stays where the user sent it.

## Palette

- The swatch opens the shared Popover, aligned to the swatch's left edge, with the fixed palette (`CALENDAR_PALETTE` in `src/services/constants.ts`) as a two-column listbox of 44px rows. Each colour is named in text, the current one carries the check, and a colour another calendar has reads "Used by Garden" but stays selectable: two calendars may share a colour.
- Twelve colours, the four default calendars' first. Every one is at least `MIN_CALENDAR_INTERFACE_DELTA_E` from the interface channels (checked by a test), and the blue and green families are left out entirely so no calendar reads as today or as an action. A new calendar takes the first colour no calendar uses yet; once all are used the palette starts over.
