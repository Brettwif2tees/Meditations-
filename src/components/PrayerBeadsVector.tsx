import React from 'react';

interface PrayerBeadsVectorProps {
  labeled?: boolean;
  className?: string;
}

const CX = 130;
const CY = 110;
const R = 78;
const WEEK_ANGLES = [
  [74, 64.5, 55, 45, 35, 25.5, 16],
  [-16, -25.5, -35, -45, -55, -64.5, -74],
  [-106, -115.5, -125, -135, -145, -154.5, -164],
  [164, 154.5, 145, 135, 125, 115.5, 106],
];

function polar(deg: number, radius = R) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  };
}

export const PrayerBeadsVector: React.FC<PrayerBeadsVectorProps> = ({
  labeled = false,
  className = '',
}) => {
  const cruciforms = [
    { x: CX, y: CY + R, label: 'C1' },
    { x: CX + R, y: CY, label: 'C2' },
    { x: CX, y: CY - R, label: 'C3' },
    { x: CX - R, y: CY, label: 'C4' },
  ];

  return (
    <svg
      viewBox={labeled ? '0 0 260 324' : '0 0 260 300'}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Illustration of 33-bead Anglican prayer beads"
    >
      {/* Cord circle */}
      <circle
        cx={CX}
        cy={CY}
        r={R}
        className="stroke-[#BFA074] dark:stroke-[#7A6855]"
        strokeWidth="2.5"
      />

      {/* Stem cord */}
      <line
        x1={CX}
        y1={CY + R + 10}
        x2={CX}
        y2={252}
        className="stroke-[#BFA074] dark:stroke-[#7A6855]"
        strokeWidth="2.5"
      />

      {/* Counter-clockwise direction arc inside circle when labeled */}
      {labeled && (
        <g opacity={0.85}>
          <path
            d="M 150 156 A 48 48 0 0 0 176 122"
            className="stroke-[#1B6CA8] dark:stroke-[#6EC0F0]"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 171 126 L 177 120 L 179 128"
            className="stroke-[#1B6CA8] dark:stroke-[#6EC0F0]"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x={CX}
            y={CY + 4}
            textAnchor="middle"
            className="fill-[#5C3D21] dark:fill-[#DFD3C3]"
            fontSize="11"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontStyle="italic"
            fontWeight="700"
          >
            33 Beads
          </text>
        </g>
      )}

      {/* 28 Week Beads (4 groups of 7) */}
      {WEEK_ANGLES.flatMap((group, wIdx) =>
        group.map((deg, bIdx) => {
          const pt = polar(deg);
          return (
            <circle
              key={`w-${wIdx}-${bIdx}`}
              cx={pt.x}
              cy={pt.y}
              r={5.5}
              className="fill-[#5C3D21] dark:fill-[#C7B8A3]"
            />
          );
        })
      )}

      {/* 4 Cruciform Beads */}
      {cruciforms.map((c) => (
        <g key={c.label}>
          <circle
            cx={c.x}
            cy={c.y}
            r={11.5}
            className="fill-[#7CC4F0] dark:fill-[#1D4B6E] stroke-[#1B6CA8] dark:stroke-[#6EC0F0]"
            strokeWidth="1.8"
          />
          {labeled && (
            <text
              x={c.x}
              y={c.y + 3.5}
              textAnchor="middle"
              className="fill-[#165585] dark:fill-[#DFF0FC]"
              fontSize="9"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {c.label}
            </text>
          )}
        </g>
      ))}

      {/* Invitatory Bead */}
      <circle
        cx={CX}
        cy={224}
        r={11}
        className="fill-[#7CC4F0] dark:fill-[#1D4B6E] stroke-[#1B6CA8] dark:stroke-[#6EC0F0]"
        strokeWidth="1.8"
      />

      {/* Cross */}
      <rect
        x={CX - 4.5}
        y={248}
        width={9}
        height={38}
        rx={0.5}
        className="fill-[#5C3D21] dark:fill-[#C7B8A3]"
      />
      <rect
        x={CX - 14}
        y={258}
        width={28}
        height={8.5}
        rx={0.5}
        className="fill-[#5C3D21] dark:fill-[#C7B8A3]"
      />

      {/* Labels for Explanation Page */}
      {labeled && (
        <g
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="9.5"
          fontWeight="600"
          className="fill-[#5C3D21] dark:fill-[#DFD3C3]"
        >
          <text x={212} y={168} textAnchor="start">
            Week 1
          </text>
          <text x={212} y={54} textAnchor="start">
            Week 2
          </text>
          <text x={48} y={54} textAnchor="end">
            Week 3
          </text>
          <text x={48} y={168} textAnchor="end">
            Week 4
          </text>
          <text
            x={148}
            y={227}
            textAnchor="start"
            className="fill-[#165585] dark:fill-[#6EC0F0]"
          >
            Invitatory
          </text>
          <text x={148} y={272} textAnchor="start">
            Cross
          </text>
        </g>
      )}
    </svg>
  );
};
