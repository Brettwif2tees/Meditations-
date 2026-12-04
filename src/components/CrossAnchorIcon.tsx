import React, { useId } from 'react';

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
  const uid = useId().replace(/:/g, '');

  if (monochrome) {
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
        <circle cx="32" cy="10.5" r="4.8" stroke="currentColor" strokeWidth="3.2" />
        <path d="M29.6 15.5H34.4L35.4 53.5H28.6L29.6 15.5Z" fill="currentColor" />
        <rect x="14.5" y="22" width="35" height="5.2" rx="1.6" fill="currentColor" />
        <path
          d="M14 38.5C14 49.5 22.5 54.5 32 54.5C41.5 54.5 50 49.5 50 38.5"
          stroke="currentColor"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <path d="M7.5 39.5L13.5 30L20.5 38.5L14.5 40.5Z" fill="currentColor" />
        <path d="M56.5 39.5L50.5 30L43.5 38.5L49.5 40.5Z" fill="currentColor" />
      </svg>
    );
  }

  const ironVertId = `iron-v-${uid}`;
  const blackStockId = `black-s-${uid}`;
  const steelFlukeId = `steel-f-${uid}`;
  const ropeId = `rope-${uid}`;
  const ringId = `ring-${uid}`;
  const shadowId = `shadow-${uid}`;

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
      <defs>
        {/* Blackened hand-forged wrought-iron vertical gradient */}
        <linearGradient id={ironVertId} x1="27" y1="15" x2="37" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4A4D52" />
          <stop offset="40%" stopColor="#24262A" />
          <stop offset="100%" stopColor="#0E0F12" />
        </linearGradient>

        {/* Weathered blackened iron / charred-oak crossbeam */}
        <linearGradient id={blackStockId} x1="14" y1="21" x2="50" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#313439" />
          <stop offset="30%" stopColor="#494D54" />
          <stop offset="70%" stopColor="#2B2D32" />
          <stop offset="100%" stopColor="#141518" />
        </linearGradient>

        {/* Patina iron / sea-weathered steel for flukes */}
        <linearGradient id={steelFlukeId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4E8BB8" />
          <stop offset="48%" stopColor="#215B88" />
          <stop offset="100%" stopColor="#123856" />
        </linearGradient>

        {/* Forged ring gradient */}
        <linearGradient id={ringId} x1="26" y1="5" x2="38" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6AA5CF" />
          <stop offset="50%" stopColor="#205C8A" />
          <stop offset="100%" stopColor="#123A58" />
        </linearGradient>

        {/* Weathered ash-gray twisted twine lashing */}
        <linearGradient id={ropeId} x1="26" y1="20" x2="38" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDD9D0" />
          <stop offset="55%" stopColor="#A59F95" />
          <stop offset="100%" stopColor="#66615A" />
        </linearGradient>

        <filter id={shadowId} x="-15%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="1.1" floodColor="#0C0D10" floodOpacity="0.3" />
        </filter>
      </defs>

      <g filter={`url(#${shadowId})`}>
        {/* Top Forged Shackle Ring */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M32 4.5C27.85 4.5 24.5 7.75 24.5 11.75C24.5 15.75 27.85 19 32 19C36.15 19 39.5 15.75 39.5 11.75C39.5 7.75 36.15 4.5 32 4.5ZM32 7.6C29.65 7.6 27.75 9.45 27.75 11.75C27.75 14.05 29.65 15.9 32 15.9C34.35 15.9 36.25 14.05 36.25 11.75C36.25 9.45 34.35 7.6 32 7.6Z"
          fill={`url(#${ringId})`}
        />
        {/* Ring specular rim */}
        <path
          d="M27.4 9.5C28.3 7.4 30.2 6.2 32.5 6.2"
          stroke="#A8D3F0"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Curved Forged Black Anchor Arms (back layer) */}
        <path
          d="M13.5 38C13.5 49.5 22 55.2 32 55.2C42 55.2 50.5 49.5 50.5 38"
          stroke="#0A0B0D"
          strokeWidth="5.8"
          strokeLinecap="round"
        />
        <path
          d="M13.5 38C13.5 49.2 22 54.6 32 54.6C42 54.6 50.5 49.2 50.5 38"
          stroke={`url(#${ironVertId})`}
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        {/* Inner beveled highlight along anchor arms */}
        <path
          d="M15.4 40.5C16.6 48.2 23.4 52.8 32 52.8C40.6 52.8 47.4 48.2 48.6 40.5"
          stroke="#7E838C"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Tapered Forged Black Vertical Shank */}
        <path
          d="M29.4 16.5H34.6L35.7 52.5C35.7 54.8 34.1 57.5 32 57.5C29.9 57.5 28.3 54.8 28.3 52.5L29.4 16.5Z"
          fill={`url(#${ironVertId})`}
          stroke="#090A0C"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        {/* Shank left bevel highlight & forged hammer marks */}
        <path
          d="M30.2 18L29.4 51.5"
          stroke="#8D929B"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M30 33.5H33.5M29.8 40.5H33.8M29.6 47H34"
          stroke="#090A0C"
          strokeWidth="0.7"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Shackle Collar & Pewter Pin */}
        <rect
          x="28.3"
          y="15.4"
          width="7.4"
          height="3.4"
          rx="1.2"
          fill="#1E2024"
          stroke="#090A0C"
          strokeWidth="0.7"
        />
        <circle cx="32" cy="17.1" r="1.1" fill="#C4C9D1" />

        {/* Rustic Blackened Crossbeam (Stock) */}
        <path
          d="M15.2 21.8L48.8 21.8L50.4 23.4V26.2L48.8 27.6L15.2 27.6L13.6 26.2V23.4L15.2 21.8Z"
          fill={`url(#${blackStockId})`}
          stroke="#0A0B0D"
          strokeWidth="0.85"
          strokeLinejoin="round"
        />
        {/* Forged bevel & grain on crossbeam */}
        <path
          d="M15.8 22.8H48.2"
          stroke="#888D96"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M17.5 24.7H26.5M37.5 24.9H46.5M20 26.2H25M39 26.1H44.5"
          stroke="#0E0F12"
          strokeWidth="0.65"
          strokeLinecap="round"
          opacity="0.7"
        />
        {/* Forged end iron bands & pewter rivets */}
        <rect x="16.4" y="21.9" width="2.2" height="5.6" rx="0.4" fill="#131417" />
        <rect x="45.4" y="21.9" width="2.2" height="5.6" rx="0.4" fill="#131417" />
        <circle cx="17.5" cy="24.7" r="0.85" fill="#C8CDD5" />
        <circle cx="46.5" cy="24.7" r="0.85" fill="#C8CDD5" />

        {/* Rustic Twine Cross-Lashing at Center Junction */}
        <path
          d="M27.6 20.8L36.4 28.6"
          stroke="#272624"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M27.6 20.8L36.4 28.6"
          stroke={`url(#${ropeId})`}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M36.4 20.8L27.6 28.6"
          stroke="#272624"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M36.4 20.8L27.6 28.6"
          stroke={`url(#${ropeId})`}
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Forged Crown Boss at Base */}
        <circle
          cx="32"
          cy="55.2"
          r="2.9"
          fill={`url(#${ironVertId})`}
          stroke="#090A0C"
          strokeWidth="0.8"
        />
        <circle cx="31.3" cy="54.5" r="0.9" fill="#8D929B" opacity="0.7" />

        {/* Left Faceted Spade Fluke */}
        <path
          d="M7.2 39.2L13.2 29.2L20.6 38.2L14.5 40.8L7.2 39.2Z"
          fill={`url(#${steelFlukeId})`}
          stroke="#102E46"
          strokeWidth="0.85"
          strokeLinejoin="round"
        />
        {/* Fluke central ridge highlight */}
        <path
          d="M13.2 29.5L14.4 40.3"
          stroke="#88C1E6"
          strokeWidth="0.95"
          strokeLinecap="round"
          opacity="0.8"
        />
        <path
          d="M13.2 29.5L8.2 38.7"
          stroke="#79B4DC"
          strokeWidth="0.7"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Right Faceted Spade Fluke */}
        <path
          d="M56.8 39.2L50.8 29.2L43.4 38.2L49.5 40.8L56.8 39.2Z"
          fill={`url(#${steelFlukeId})`}
          stroke="#102E46"
          strokeWidth="0.85"
          strokeLinejoin="round"
        />
        {/* Fluke central ridge highlight */}
        <path
          d="M50.8 29.5L49.6 40.3"
          stroke="#88C1E6"
          strokeWidth="0.95"
          strokeLinecap="round"
          opacity="0.8"
        />
        <path
          d="M50.8 29.5L55.8 38.7"
          stroke="#79B4DC"
          strokeWidth="0.7"
          strokeLinecap="round"
          opacity="0.55"
        />
      </g>
    </svg>
  );
};
