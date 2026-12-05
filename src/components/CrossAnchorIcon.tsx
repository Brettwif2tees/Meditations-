import React from 'react';

interface CrossAnchorIconProps {
  className?: string;
  size?: number;
  monochrome?: boolean;
}

export const CrossAnchorIcon: React.FC<CrossAnchorIconProps> = ({
  className = '',
  size = 32,
  monochrome = false,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <g
        className={
          monochrome ? 'text-current' : 'text-[#121316] dark:text-[#EFE6D8]'
        }
      >
        {/* Hand-Forged Vertical Cross-Anchor Shank (no top ring) */}
        <path
          d="M29.1 9.2L30.8 8.3L33.4 8.5L34.9 9.3L34.7 18.4L35.3 34.6L35.7 52C35.8 54.8 34.1 57.5 32 57.7C29.8 57.5 28.2 54.8 28.3 52L28.8 34.4L29.1 18.4Z"
          fill="currentColor"
        />

        {/* Rustic Iron-Bound Cross Member */}
        <path
          d="M13.4 19.5L14.9 18.3L16 18.4L16.3 17.8L18.4 17.9L18.6 18.5L28.1 18.4L28.7 17.7L35.3 17.7L35.9 18.4L45.4 18.5L45.6 17.9L47.7 17.8L48 18.4L49.1 18.2L50.6 19.5L50.2 23.1L48.9 24.1L15.1 24.1L13.7 23.1Z"
          fill="currentColor"
        />

        {/* Forged Anchor Arms & Crown Boss */}
        <path
          d="M13.2 37.8C13.1 49.8 21.8 55.3 32 55.3C42.2 55.3 50.9 49.8 50.8 37.8"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="32" cy="55.3" r="3.2" fill="currentColor" />

        {/* Rustic Barbed Left Anchor Fluke */}
        <path
          d="M6.5 39.6L13.1 28.3L21.1 38.4L16.2 39.6L14.4 41.7L11.2 40.3Z"
          fill="currentColor"
        />

        {/* Rustic Barbed Right Anchor Fluke */}
        <path
          d="M57.5 39.6L50.9 28.3L42.9 38.4L47.8 39.6L49.6 41.7L52.8 40.3Z"
          fill="currentColor"
        />
      </g>

      {/* Hand-Inlaid Blue Line Flush Below Cross Member */}
      <path
        d="M14.3 23.9H49.7L49.1 26.1C40.2 26.35 23.8 26.35 14.9 26.1Z"
        className={
          monochrome ? 'fill-current' : 'fill-[#1B6CA8] dark:fill-[#4BA3DC]'
        }
      />
    </svg>
  );
};
