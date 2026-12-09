# Calendar Task Manager

Glossary of domain terms used in this project.

## Language

**Visible month**:
The month the calendar is currently showing, as named in the header.

**Month grid**:
The full 6×7 view of the Visible month, including dimmed days from neighbouring months.

**Month swipe**:
A horizontal gesture on the Month grid, on mobile only, that moves the Visible month to the previous or next month. It changes the Visible month and does not change the selected date.

**Agenda panel**:
The desktop panel beside the Month grid that lists the events of the selected day and lets the user open that day, add an event to it, edit one of its events, or edit its Day note in place. Clicking an event in the Month grid selects its day and points out that event here; editing starts from the panel. Its header shows the day's events total, the Calendar mix and the Holiday line; the Day note sits at its foot. It can be closed, and shown again from the header.

**Bottom sheet**:
The mobile sheet over the Month grid that lists the events of the selected day, with the same events total, Calendar mix, Holiday line and Day note as the Agenda panel. The user can pull it up to read more or push it down to see more of the calendar. Collapsed, scrolling its event list pulls it open; open, scrolling up once its content is at the top (a fresh scroll, not the one that reached the top) pushes it back down, and a scroll or drag that is still moving something inside the sheet never does. Collapsed, the Day note shows as a small button in its bottom right corner (a dot when the date has a note) that opens the note without expanding the sheet. The Day page's **Details sheet** is built the same way, with the same surface and the same scroll gestures.

**Free day**:
A selected day with no events, as the Agenda panel and the Bottom sheet show it: their events total reads "Free day" instead of "0 events", and the body leads with what is coming instead of saying the day is empty again: the **Next event** (the first event after the day; on the Day page its caption says how far it is from the Viewed day, "Next day" or "3 days later", and on today "Tomorrow" or "in 3 days"), then **After that**, the next three days with events after it (within 30 days), each opening that day. Both ignore the Calendar filter. On the Day page the events board reads "Free day" with one empty slot in place of its rows (pointing to Quick add, or on a past day only saying nothing was planned), then leads with the **Next event** too (with "+N more" when its day holds other events) and **After that**. That is the free day's only list of what is coming: the Details drawer and the Details sheet leave Coming up out on a free day, so no day is listed twice; Weather, the Holiday line and the Day note stay as on any day.

**First run**:
The state with no events anywhere. The Agenda panel and Bottom sheet hold its one empty state (how adding works, and on desktop an "Add to <day>" button; on mobile it points to the + docked beside the Bottom sheet's date); Home shows no empty-month note.

**Calendar**:
A user-made group of events with its own colour. An event belongs to at most one calendar, and may belong to none. Every calendar has a unique, non-empty name and a colour, from a fixed named palette or a custom one the interface and background leave free (two calendars may share a colour). Work, Personal, Health and Holidays are made on first run and are ordinary calendars after that: any can be renamed, recoloured or deleted, and a user may have no calendars at all. Deleting a calendar deletes its events, unless the user moves them in the delete confirmation to another calendar or to No calendar; closing the confirmation deletes nothing. A deletion can be undone for a few seconds from the **Undo status** on the Calendars page, which puts the calendar and its events back exactly as they were.

**Undo status**:
The Calendars page's status line right after a calendar is deleted: what was deleted and where its events went ("Deleted “Work” · 7 events moved to No calendar."), with Undo for 10 seconds. Undo restores the calendar (name, colour, place in the order) and its events as they were. Only the latest deletion can be undone.

**Calendars page**:
The page (`/calendars`) where calendars are made, renamed, recoloured, reordered and deleted, opened from Calendars in the sidebar's navigation. It shows one month at a time (the month Home showed, changed with its own ‹ Today › in the header, or a swipe on the grid below lg). A list of calendars (below lg, the Calendars sheet docked at the foot of the screen) goes with the picked calendar's hero (name, colours, delete) above a month grid of every calendar's events; changes are saved at once, and an empty or duplicate name is refused, keeping the previous one. The order set here is the order calendars appear in everywhere. While No-calendar events exist, a read-only "No calendar" entry with their count closes the list. The only other place a calendar can be made is the full event form's calendar field.

**No-calendar event**:
An event that belongs to no calendar, labelled "No calendar" wherever a calendar name would show. Its marks (bar, Event square, Calendar mix segment) are drawn solid in the ink colour, never grey, so it is not mistaken for a Dimmed event.
_Avoid_: uncategorised, unfiled

**Calendar filter**:
The set of Active calendars chosen in the sidebar. While No-calendar events exist, My calendars ends with a "No calendar" entry that can be in the filter like a calendar. A user can have several Active calendars at once. Lives for the session only.

**Active calendar**:
A calendar that is currently in the Calendar filter.

**Clear filter**:
The sidebar action that removes every Active calendar at once, leaving the Calendar filter empty.

**Dimmed event**:
An event whose calendar is not an Active calendar while the Calendar filter is non-empty. It stays visible but greyed out and non-interactive; it is never hidden.

**Viewed day**:
The date the Day page is showing, taken from its URL (`/day/YYYY-MM-DD`). It is separate from the selected date on Home.

**Week strip**:
The row at the top of the Day page showing the Viewed day's week, Monday to Sunday. The first row of the Day board: each day is a board cell with its numeral in the Headline face. The Viewed day is the lit cell, expanded, with its numeral in the info colour (blue: it says which day this is, it is not an action), weekday, month and year; the other days are compact cells showing their Calendar mix (grey on past days), and clicking one opens that day. On desktop, chevrons at either end show the previous or next week; on mobile, a swipe does the same; neither changes the Viewed day. While another week is shown, Back to {day} returns to the Viewed day's week; on phones it takes Back to month's place (one back control at a time) beside the shown week's month, or both months for a week across a month end.

**Quick add**:
The bar on the Day page that adds an event to the Viewed day from just a title and a calendar choice. Its calendar defaults to the single Active calendar when exactly one is chosen, otherwise No calendar; the full event form defaults the same way. An empty title is not added. For anything more, the user opens the full event form.

**Day board**:
The body of the Day page, set as a board under the Week strip: Quick add and the events board (the day's events total over one framed list of event rows, numbered once there are two or more: the event's place in the day over its calendar's colour, then title, calendar name and description; a Dimmed event stays as a disabled row with its colour hatched), beside the **Details drawer**. On phones the drawer's blocks are the **Details sheet** instead. On phones Quick add and the collapsed Details sheet stay put at the foot of the screen while only the events board scrolls.

**Details drawer**:
The column beside the events board on desktop holding the day's blocks, in order: **Weather** (the day's Conditions), **Coming up** (Upcoming; not on a Free day, whose board lists what is coming), the **Holiday line** (the same line as Home's, in the place the AI insights block held; absent on a day with no holiday) and the **Day note**. It scrolls with the page, its blocks at their own height. Weather and Coming up can be folded by the user to their header, showing a one-line reading; the Holiday line and the Day note are never folded. The drawer never folds a block to make room, so opening one block never folds another. Hand folds are kept. It can be closed to a slim full-height rail, and that choice is kept too.

**Details sheet**:
The phone form of the Details drawer: a sheet like the Bottom sheet that stays visible at the foot of the Day page, above Quick add. Collapsed, it shows its header: a strip with the day's **Lead block** beside a **Detail chip** for each other block, over the Holiday line; the lead block or a chip opens the sheet at its block, and in the open sheet jumps to it. The header is the same on every day, busy, short or free, and stays the same open and collapsed. Open, the blocks are stacked with the lead block first and unfolded and the others folded to their header; Weather and Coming up can be folded and unfolded like in the Details drawer, the Day note is always open. The Holiday line has no chip: it is always in view in the header. On a short day the collapsed sheet rises to meet the events board as a preview of its lead block, fading out over an "All details" cue; reaching into the preview (a tap, a drag up, a scroll) opens the sheet. It sinks back as the board grows. On a Free day it leaves Coming up out, since the board already shows what comes next. When Coming up leads ("Next", the next day with events), its block in the sheet is After that, the days after that one, so the next day is shown once.

**Lead block**:
The block that leads the collapsed Details sheet for a day, with its reading large enough to read at a glance: Coming up when something is coming, otherwise Weather when there is a forecast (or one is loading), otherwise the first other block shown.

**Detail chip**:
A block of the Details sheet other than the Lead block, shown in the collapsed strip as an icon over one word, plain when the block holds something and faint when it is empty ("None", "No note"); while its block loads, a pulsing bar stands in for the word.

**Conditions**:
The weather for the Viewed day at the user's location, shown in the Details drawer as **Weather**: the sky and the day's lowest and highest temperature (always low first: "Low −3° · High 1°" in the card, "−3°/1°" wherever it is folded to one line; a single figure when both round alike), led on today by the temperature now. The location is the user's saved one (the device position or a searched city), else an **Approximate location** near the browser's time zone, shown at once and labelled as approximate. The browser is asked for the device position once, and a position that arrives replaces the approximate one. The user can search for a city, or ask again for the device position, at any time. Only if no location can be found at all does it show a "Set location" prompt; for days outside the weather service's range it is hidden.

**Approximate location**:
The city nearest the browser's time zone, used by Conditions until a saved location exists. It is never saved and is always labelled as approximate.

**Upcoming**:
On the Day page, the **Coming up** section of the Day board, listing the next three days after the Viewed day that have events, within 30 days. Each day is a group: its date and a few of its events, each in its calendar's colour, with a "+N more" under them for the rest; the group opens that day. The free day's After that on the Day board reads the same way. It ignores the Calendar filter.

**Calendar mix**:
The day's events split by calendar, in the Agenda panel, the Bottom sheet and the Day page: one segment per calendar, sized by its share of the day's events, so it shows which calendars dominate the day; No-calendar events take one segment of their own, always last. It ignores the Calendar filter; a filtered-out calendar is shown hatched rather than removed, so the day keeps its shape. A day with no events has no Calendar mix; its place stays empty. Also shown on the Day page, in the Week strip cells and, on mobile, above the events board.

**Month mix**:
The same split for a whole month's events: in the sidebar's My calendars, for the month Home shows, and in the Calendars sheet's header, for the month the Calendars page shows, where the picked calendar's segment is outlined. No-calendar events take the last segment, as in the Calendar mix. A month with no events shows an empty track in its place.
_Avoid_: mix bar

**Calendar dot**:
The small round mark in a calendar's colour that stands for the calendar itself: beside each calendar in My calendars, in the event form's calendar field, and in Quick add (the swatch at the start of the field and its calendar choice). Round is reserved for calendars: an event is never shown as a dot.
_Avoid_: event dot

**Event square**:
The small square mark that stands for a single event, in its calendar's colour: the marks in a Month grid cell on phones, the events listed when a day has none (the next event and After that), and the events in Coming up. In a phone Month grid cell the squares are grouped: one per calendar with events that day, not one per event. A Dimmed event's square is hollow. Bars (an event row's cap, a Month grid chip, Calendar mix segments) are the same square language drawn long, so they are neither Event squares nor Calendar dots.
_Avoid_: dot (for an event)

**Holiday line**:
The one line that names the selected day's holiday, taken from the same answer as AI insights: in the header of the Agenda panel and the Bottom sheet, and on the Day page in the Details drawer and in the header of the Details sheet. It is the same component in all of them. It shows only the name, labelled as AI output with where the holiday is observed (a country, or worldwide); selecting it opens a popover with that answer in full (name, description and the fact). It is blank when the day has no holiday or AI insights are switched off; when the answer fails it says why in the same row ("Limit reached", with the wait when it is known; "Not set up" when the key is refused; "Unavailable" when a Retry failed too; otherwise "Couldn't load") and offers Retry only where a Retry could help. On Home and in the Details sheet its space is kept free whenever AI insights are on, so what sits below does not move from one day to the next; in the Details drawer the row is absent on a day with no holiday (nothing loading or failed).

**Day note**:
One plain-text note per date, saved automatically as the user writes. It is written in place in the Agenda panel and the Bottom sheet, and at the foot of the Details drawer and the Details sheet, always as the same single row, with no heading and no fold: it grows with the text while it is written and shows two lines at rest, with Show more for a longer note; the note is the same one everywhere. The Details sheet keeps a Detail chip for it, so it can be reached. An emptied note is removed, and the note can also be removed in one click. A Day note is not an event: it never appears in the Month grid, the Calendar mix or any event count.

## Rules

- A Month swipe behaves exactly like the header arrows: it changes the Visible month and leaves the selected date untouched.
- Every change of the Visible month after Home opens is announced to screen readers by its name and year, whatever caused it.
- Today changes both: it shows today's month and selects today. When the selected date is outside the Month grid, the Agenda panel and Bottom sheet say it is not in view and offer to go to its month.
- Clicking a calendar in the sidebar toggles it in or out of the Calendar filter; no modifier key is needed.
- My calendars in the sidebar only lists calendars and sets the Calendar filter; calendars are managed on the Calendars page, where the filter is shown but switched off because it does nothing there.
- Deleting a calendar removes it from the Calendar filter; renaming or recolouring it does not change the filter.
- An empty Calendar filter means no filtering: no event is a Dimmed event.
- The Calendar filter does not affect the per-calendar event counts shown in the sidebar.
- On the Day page the Calendar filter only produces Dimmed events on the events board; the events count, Calendar mix and Upcoming always count every event.
- A Week strip swipe changes the week shown, never the Viewed day; only picking a day (a cell, the mini-calendar, the arrow keys or Today) changes the Viewed day.
