import {IconProps} from './types';

// A calendar page with one day marked: a single day (the Day page), beside CalendarIcon's month
const DayIcon = ({size, ...restProps}: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    aria-hidden
    className={size}
    {...restProps}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h16V20H4zM4 10.5h16M8 4v4M16 4v4" />
    <path fill="currentColor" stroke="none" d="M11 13.5h3.5V17H11z" />
  </svg>
);

export default DayIcon;
