import {IconProps} from './types';

// Three rows, each led by a round mark: the calendars as a list (the Calendars page)
const CalendarsIcon = ({size, ...restProps}: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    aria-hidden
    className={size}
    {...restProps}>
    <path strokeLinecap="round" d="M10 7h10M10 12h10M10 17h10" />
    <circle cx="5.5" cy="7" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="5.5" cy="12" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="5.5" cy="17" r="1.25" fill="currentColor" stroke="none" />
  </svg>
);

export default CalendarsIcon;
