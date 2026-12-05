# Calendars page

The page at `/calendars` (`src/pages/Calendars`), opened from "Manage calendars" under My calendars, where calendars are made and changed. Terms as in `GLOSSARY.md` (**Calendar**, **Calendars page**, **No-calendar event**); the system rules are in `overview.md`.

## Layout

- The app's sidebar stays; the page's controls row is built like the Day page's Masthead row (sidebar toggle, then "Back to month", which returns Home to the month and selection it had).
- Below it, one column up to `max-w-2xl`: the `h1` "Calendars", one line saying how editing works, then the list. Rows are hairline-ruled, square, 56px tall on phones and 48px from `md`, with no cards.
- Each row, left to right: the **drag handle** (a faint six-dot grip, 44px square on phones, 28 × 36px from `md`), the **swatch** (the Calendar dot in a 44px / 36px square button), the **name** (a full-width button that turns into a text field in place), the **all-time event count** ("3 events", caption, faint), the **delete control** (a borderless trash square that turns rose on hover). "+ New calendar" and the "No calendar" row are indented by the handle's column so their dots line up with the swatches, and the "No calendar" row keeps an empty delete slot so the counts line up.
- After the calendars: "+ New calendar", then, only while No-calendar events exist, a read-only "No calendar" row (ink dot, muted name, count). With no calendars the list is preceded by "No calendars yet".

## Editing in place

- Clicking a name swaps it for a text field with the text selected. Enter or leaving the field saves; Esc abandons. There is no Save button.
- A refused name (empty, or used by another calendar ignoring case and surrounding spaces) is not saved: the row goes back to the previous name and a rose line with a warning icon under it says why ("“Health” is already a calendar. Kept “Work”."). The line is a polite live region and is tied to the name button with `aria-describedby`.
- "+ New calendar" becomes a focused name field beside the dot of the colour the calendar will get. Enter or leaving it creates the calendar at the end of the list. A refused name on Enter keeps the field open with the reason; leaving an empty field just closes it.
- Focus returns to the name button (or "+ New calendar") after Enter or Esc; after a blur it stays where the user sent it.

## Reordering

- Dragging the handle (mouse, touch or pen, through pointer events; `touch-action: none` on the handle so a touch drag doesn't scroll the page) lifts the row onto the raised surface with a strong outline; it follows the pointer while the rows it passes slide out of its way (150 ms, none under reduced motion). The new order is saved once, on drop. No drag library: `src/pages/Calendars/useCalendarReorder.ts`.
- With the handle focused, the Up and Down arrow keys move the calendar one place and focus stays on the handle. The handle is labelled "Reorder Work, position 1 of 4" and described by "Drag to reorder, or press the Up and Down arrow keys"; every move is announced in a polite live region ("Work moved to position 2 of 4", or "Work is already first").
- The order is the calendar list's own order, so My calendars, the Calendar mix, the event form's calendar field and Quick add's calendar choice all follow it; "No calendar" keeps its fixed place in each (first in the form and Quick add, last in My calendars and the mix).

## Palette

- The swatch opens the shared Popover, aligned to the swatch's left edge, with the fixed palette (`CALENDAR_PALETTE` in `src/services/constants.ts`) as a two-column listbox of 44px rows. Each colour is named in text, the current one carries the check, and a colour another calendar has reads "Used by Garden" but stays selectable: two calendars may share a colour.
- Twelve colours, the four default calendars' first. Every one is at least `MIN_CALENDAR_INTERFACE_DELTA_E` from the interface channels (checked by a test), and the blue and green families are left out entirely so no calendar reads as today or as an action. A new calendar takes the first colour no calendar uses yet; once all are used the palette starts over.

## Delete confirmation

- The row's delete control opens the shared Modal, titled "Delete “Work”?", with a close button, Cancel and a rose filled Delete (the dialog's one solid control). Esc, the close button, Cancel and a click outside all delete nothing.
- An empty calendar gets one line ("“Work” has no events.") and "Delete calendar".
- A calendar with events says how many it holds across all dates and offers two radios: "Move events to [picker]", chosen by default, or "Delete calendar and events". The picker lists "No calendar" first (the default target), then the other calendars in order, each with its Calendar dot; picking from it also selects the move radio. With no other calendar, No calendar is the only target. When deleting the events is chosen the button says so: "Delete calendar and 3 events".
- Deleting is one `deleteCalendar` action (`redux/myCalendars/actions.ts`) carrying the id and what to do with the events; the events and calendars slices both respond, so events, the count map, the Calendar filter and saved storage change together. A move onto the deleted calendar itself or onto a calendar not in the list is invalid (`isDeleteCalendarValid`): the store drops it before either slice changes (`setupStore`'s root reducer), so no event points at a missing calendar.
