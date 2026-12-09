import {IconProps} from './types';

// A four-point sparkle, the mark for AI-generated content
const SparkleIcon = ({size, ...restProps}: IconProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={size}
      {...restProps}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.8 4.5 11 8.6a4 4 0 0 0 2.4 2.4l4.1 1.2-4.1 1.2a4 4 0 0 0-2.4 2.4L9.8 20l-1.2-4.2a4 4 0 0 0-2.4-2.4L2 12.2 6.2 11a4 4 0 0 0 2.4-2.4L9.8 4.5ZM18 3v4M16 5h4M18.5 16.5v3M17 18h3"
      />
    </svg>
  );
};

export default SparkleIcon;
