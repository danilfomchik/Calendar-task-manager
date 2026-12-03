import {IconProps} from './types';

// The Return key's corner arrow, for a field's submit control
const EnterIcon = ({size, ...restProps}: IconProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={size}
      {...restProps}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 4.5v6.75a3 3 0 0 1-3 3H5.25" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75-4.5 4.5 4.5 4.5" />
    </svg>
  );
};

export default EnterIcon;
