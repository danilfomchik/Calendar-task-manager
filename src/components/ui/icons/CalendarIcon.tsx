import {IconProps} from './types';

// A calendar page with its two binding rings and a header rule
const CalendarIcon = ({size, ...restProps}: IconProps) => (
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
  </svg>
);

export default CalendarIcon;
