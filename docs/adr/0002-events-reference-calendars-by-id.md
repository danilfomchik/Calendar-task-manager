# Events reference calendars by a fixed id

Calendars used to be a hardcoded enum (Work, Personal, Health, Holidays), and each event stored its calendar's **name** (`eventCalendar: 'Work'`), as did the per-month count map. Now that users can create, rename, recolour and delete calendars, each calendar gets a fixed id that never changes, and an event stores that id, or nothing for a No-calendar event. Renaming a calendar then touches only the calendar, never its events.

Stored events are converted in memory when the app loads, not by a migration that rewrites storage: each stored name is mapped to the id of the default calendar made from it on first run, so no event loses its calendar. Events saved before calendars existed, which carry only their own random `color`, become No-calendar events and their colour is no longer shown. The new shape reaches `localStorage` the next time events are saved, which already writes the whole events map.

## Considered options

- **Keep storing names and rewrite every matching event on rename**: no conversion step, but every rename becomes a write across all events and the count map, and a half-finished rewrite would leave events pointing to a calendar that no longer exists.
