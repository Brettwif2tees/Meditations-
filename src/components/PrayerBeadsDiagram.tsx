import React, { useMemo } from 'react';
import {
  BeadSlotId,
  PrayerDefinition,
  PrayerStage,
  resolvePrayerTheme,
} from '../data/prayers';

interface PrayerBeadsDiagramProps {
  prayer: PrayerDefinition;
  activeStage: PrayerStage;
  completedSlots: Set<BeadSlotId>;
  onSelectSlot: (slotId: BeadSlotId) => void;
  onPrev?: () => void;
  onNext?: () => void;
  canPrev?: boolean;
  isLastStage?: boolean;
  fullscreen?: boolean;
  isDark?: boolean;
  children?: React.ReactNode;
}

interface BeadCoord {
  slotId: BeadSlotId;
  x: number;
  y: number;
  r: number;
  kind: 'cross' | 'invitatory' | 'cruciform' | 'week';
  label: string;
  cruciformNumber?: string;
  weekNum?: 1 | 2 | 3 | 4;
  dayNum?: number;
}

const CX = 190;
const CY = 175;
const RX = 160;
const RY = 152;

const WEEK_ANGLES: Record<1 | 2 | 3 | 4, number[]> = {
  1: [75, 65, 55, 45, 35, 25, 15],
  2: [-15, -25, -35, -45, -55, -65, -75],
  3: [-105, -115, -125, -135, -145, -155, -165],
  4: [165, 155, 145, 135, 125, 115, 105],
};

function polarToEllipse(deg: number, radiusScale = 1): { x: number; y: number } {
  const rad = (deg * Math.PI) / 180;
  return {
    x: CX + RX * radiusScale * Math.cos(rad),
    y: CY + RY * radiusScale * Math.sin(rad),
  };
}

function buildArcPath(startDeg: number, endDeg: number): string {
  const start = polarToEllipse(startDeg);
  const end = polarToEllipse(endDeg);
  return `M ${start.x} ${start.y} A ${RX} ${RY} 0 0 0 ${end.x} ${end.y}`;
}

export const PrayerBeadsDiagram: React.FC<PrayerBeadsDiagramProps> = ({
  prayer,
  activeStage,
  completedSlots,
  onSelectSlot,
  onPrev,
  onNext,
  canPrev = true,
  isLastStage = false,
  fullscreen = false,
  isDark = false,
  children,
}) => {
  const beads = useMemo<BeadCoord[]>(() => {
    const list: BeadCoord[] = [
      {
        slotId: 'cross',
        x: CX,
        y: 446,
        r: 26,
        kind: 'cross',
        label: 'Cross',
      },
      {
        slotId: 'invitatory',
        x: CX,
        y: 386,
        r: 18,
        kind: 'invitatory',
        label: 'Invitatory',
      },
      {
        slotId: 'cruciform-1',
        x: CX,
        y: CY + RY,
        r: 19,
        kind: 'cruciform',
        label: 'Cruciform 1',
        cruciformNumber: '1',
      },
      {
        slotId: 'cruciform-2',
        x: CX + RX,
        y: CY,
        r: 19,
        kind: 'cruciform',
        label: 'Cruciform 2',
        cruciformNumber: '2',
      },
      {
        slotId: 'cruciform-3',
        x: CX,
        y: CY - RY,
        r: 19,
        kind: 'cruciform',
        label: 'Cruciform 3',
        cruciformNumber: '3',
      },
      {
        slotId: 'cruciform-4',
        x: CX - RX,
        y: CY,
        r: 19,
        kind: 'cruciform',
        label: 'Cruciform 4',
        cruciformNumber: '4',
      },
    ];

    ([1, 2, 3, 4] as const).forEach((weekNum) => {
      WEEK_ANGLES[weekNum].forEach((deg, idx) => {
        const pt = polarToEllipse(deg);
        list.push({
          slotId: `w${weekNum}-${idx + 1}` as BeadSlotId,
          x: pt.x,
          y: pt.y,
          r: 9.5,
          kind: 'week',
          label: `Week ${weekNum}, Bead ${idx + 1}`,
          weekNum,
          dayNum: idx + 1,
        });
      });
    });

    return list;
  }, []);

  const highlightedSet = useMemo(
    () => new Set<BeadSlotId>(activeStage.highlightedSlots),
    [activeStage.highlightedSlots]
  );

  const theme = useMemo(
    () => resolvePrayerTheme(prayer.theme, isDark),
    [prayer.theme, isDark]
  );
  const activeAccent = isDark ? '#4BA3DC' : '#1B6CA8';
  const activeHaloFill = isDark ? '#1A3B54' : '#DFF0FC';
  const activeWeekHaloStroke = isDark ? '#3A8FC7' : '#7CC4F0';
  const activeWeekNumber = activeStage.weekNumber;
  const activeWeekRange = useMemo(() => {
    if (!activeWeekNumber) return null;
    const indices = activeStage.highlightedSlots
      .filter((slot) => slot.startsWith(`w${activeWeekNumber}-`))
      .map((slot) => Number(slot.split('-')[1]) - 1)
      .filter((n) => !Number.isNaN(n) && n >= 0 && n <= 6)
      .sort((a, b) => a - b);
    if (indices.length === 0) return null;
    return { start: indices[0], end: indices[indices.length - 1] };
  }, [activeWeekNumber, activeStage.highlightedSlots]);
  const isDetourActive = activeStage.kind === 'detour';
  const singleSlot =
    activeStage.kind === 'single' ? activeStage.highlightedSlots[0] : null;

  return (
    <div
      className="relative aspect-[380/490] mx-auto select-none"
      style={{
        width: fullscreen
          ? 'min(100%, calc((100dvh - 4.25rem) * 380 / 490))'
          : 'min(100%, calc((100dvh - 8.75rem) * 380 / 490))',
      }}
    >
      <svg
        viewBox="0 0 380 490"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full block"
        role="img"
        aria-label={`Interactive prayer beads diagram for ${prayer.title}`}
      >
        {/* Main oval cord */}
        <ellipse
          cx={CX}
          cy={CY}
          rx={RX}
          ry={RY}
          fill="none"
          stroke={theme.primary}
          strokeOpacity={isDark ? 0.36 : 0.22}
          strokeWidth={2.5}
        />

        {/* Stem cord from Cruciform 1 -> Invitatory -> Cross */}
        <line
          x1={CX}
          y1={CY + RY + 19}
          x2={CX}
          y2={425}
          stroke={theme.primary}
          strokeOpacity={isDark ? 0.4 : 0.25}
          strokeWidth={2.5}
        />

        {/* Highlighted Week / Commandment Section Arc Halo */}
        {activeWeekNumber && activeWeekRange && (
          <path
            d={buildArcPath(
              WEEK_ANGLES[activeWeekNumber][activeWeekRange.start],
              WEEK_ANGLES[activeWeekNumber][activeWeekRange.end]
            )}
            fill="none"
            stroke={activeWeekHaloStroke}
            strokeWidth={26}
            strokeLinecap="round"
            strokeOpacity={isDark ? 0.3 : 0.42}
          />
        )}

        {/* Delicate leader lines from active single bead to center text */}
        {singleSlot === 'cruciform-1' && (
          <line
            x1={CX}
            y1={CY + RY - 21}
            x2={CX}
            y2={CY + RY - 26}
            stroke={theme.primary}
            strokeOpacity={0.55}
            strokeWidth={1.75}
            strokeLinecap="round"
          />
        )}
        {singleSlot === 'cruciform-2' && (
          <line
            x1={CX + RX - 21}
            y1={CY}
            x2={CX + RX - 26}
            y2={CY}
            stroke={theme.primary}
            strokeOpacity={0.55}
            strokeWidth={1.75}
            strokeLinecap="round"
          />
        )}
        {singleSlot === 'cruciform-3' && (
          <line
            x1={CX}
            y1={CY - RY + 21}
            x2={CX}
            y2={CY - RY + 26}
            stroke={theme.primary}
            strokeOpacity={0.55}
            strokeWidth={1.75}
            strokeLinecap="round"
          />
        )}
        {singleSlot === 'cruciform-4' && (
          <line
            x1={CX - RX + 21}
            y1={CY}
            x2={CX - RX + 26}
            y2={CY}
            stroke={theme.primary}
            strokeOpacity={0.55}
            strokeWidth={1.75}
            strokeLinecap="round"
          />
        )}
        {(singleSlot === 'invitatory' || singleSlot === 'cross') && (
          <line
            x1={CX}
            y1={CY + RY - 22}
            x2={CX}
            y2={CY + RY - 27}
            stroke={activeAccent}
            strokeOpacity={0.65}
            strokeWidth={1.75}
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
        )}

        {/* Special barrier indicator for Our Father after Cruciform 3 */}
        {prayer.hasPostCruciform3Barrier && (
          <g>
            <line
              x1={164.5}
              y1={4}
              x2={164.5}
              y2={46}
              stroke={theme.primaryDarkText}
              strokeWidth={2.5}
              strokeDasharray="5 4"
              strokeLinecap="round"
            />
            {isDetourActive && (
              <path
                d={`M ${CX} 44 C 110 50, 48 92, 36 175 A ${RX} ${RY} 0 0 0 ${CX + RX} ${CY}`}
                fill="none"
                stroke={activeAccent}
                strokeWidth={3}
                strokeDasharray="6 5"
                opacity={0.82}
              />
            )}
          </g>
        )}

        {/* Beads */}
        {beads.map((bead) => {
          const isActive = highlightedSet.has(bead.slotId);
          const isCompleted = completedSlots.has(bead.slotId);

          if (bead.kind === 'cross') {
            return (
              <g
                key={bead.slotId}
                onClick={() => onSelectSlot(bead.slotId)}
                className="cursor-pointer focus:outline-none"
                role="button"
                tabIndex={0}
                aria-label="Cross: jump to Cross prayer"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectSlot(bead.slotId);
                  }
                }}
              >
                <circle cx={bead.x} cy={bead.y} r={34} fill="transparent" />

                {isActive && (
                  <circle
                    cx={bead.x}
                    cy={bead.y}
                    r={30}
                    fill={activeHaloFill}
                    stroke={activeAccent}
                    strokeWidth={2.5}
                  />
                )}

                <rect
                  x={bead.x - 6}
                  y={bead.y - 24}
                  width={12}
                  height={48}
                  rx={0.5}
                  fill={theme.primary}
                  opacity={isActive ? 1 : isCompleted ? 0.72 : isDark ? 0.48 : 0.35}
                />
                <rect
                  x={bead.x - 18}
                  y={bead.y - 12}
                  width={36}
                  height={11}
                  rx={0.5}
                  fill={theme.primary}
                  opacity={isActive ? 1 : isCompleted ? 0.72 : isDark ? 0.48 : 0.35}
                />

                <text
                  x={bead.x}
                  y={bead.y + 37}
                  textAnchor="middle"
                  fill={isActive ? activeAccent : theme.primaryDarkText}
                  fontSize="11"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontStyle="italic"
                  fontWeight="700"
                  opacity={isActive ? 1 : 0.72}
                >
                  Cross
                </text>
              </g>
            );
          }

          if (bead.kind === 'invitatory' || bead.kind === 'cruciform') {
            return (
              <g
                key={bead.slotId}
                onClick={() => onSelectSlot(bead.slotId)}
                className="cursor-pointer focus:outline-none"
                role="button"
                tabIndex={0}
                aria-label={`${bead.label}: jump here`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectSlot(bead.slotId);
                  }
                }}
              >
                <circle cx={bead.x} cy={bead.y} r={26} fill="transparent" />

                {isActive && (
                  <>
                    <circle
                      cx={bead.x}
                      cy={bead.y}
                      r={bead.r + 6.5}
                      fill={activeHaloFill}
                      opacity={0.9}
                    />
                    <circle
                      cx={bead.x}
                      cy={bead.y}
                      r={bead.r + 4.5}
                      fill="none"
                      stroke={activeAccent}
                      strokeWidth={2.75}
                    />
                  </>
                )}

                <circle
                  cx={bead.x}
                  cy={bead.y}
                  r={isActive ? bead.r + 1 : bead.r}
                  fill={theme.cruciform}
                  stroke={isActive ? activeAccent : theme.primary}
                  strokeWidth={isActive ? 2 : 1.25}
                  opacity={isActive ? 1 : isCompleted ? 0.85 : isDark ? 0.62 : 0.45}
                />

                {bead.kind === 'invitatory' ? (
                  <text
                    x={bead.x}
                    y={bead.y + 3.5}
                    textAnchor="middle"
                    fill={theme.cruciformText}
                    fontSize="8.5"
                    fontFamily="Cormorant Garamond, Georgia, serif"
                    fontStyle="italic"
                    fontWeight="700"
                  >
                    Invit.
                  </text>
                ) : (
                  <text
                    x={bead.x}
                    y={bead.y + 4.5}
                    textAnchor="middle"
                    fill={theme.cruciformText}
                    fontSize="12"
                    fontFamily="Cormorant Garamond, Georgia, serif"
                    fontStyle="italic"
                    fontWeight="700"
                  >
                    C{bead.cruciformNumber}
                  </text>
                )}
              </g>
            );
          }

          return (
            <g
              key={bead.slotId}
              onClick={() => onSelectSlot(bead.slotId)}
              className="cursor-pointer focus:outline-none"
              role="button"
              tabIndex={0}
              aria-label={`Week ${bead.weekNum}, Bead ${bead.dayNum}: jump to section`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectSlot(bead.slotId);
                }
              }}
            >
              <circle cx={bead.x} cy={bead.y} r={16} fill="transparent" />

              {isActive && (
                <circle
                  cx={bead.x}
                  cy={bead.y}
                  r={bead.r + 3.8}
                  fill="none"
                  stroke={activeAccent}
                  strokeWidth={2}
                />
              )}

              <circle
                cx={bead.x}
                cy={bead.y}
                r={isActive ? bead.r + 1 : bead.r}
                fill={theme.primary}
                opacity={isActive ? 1 : isCompleted ? 0.72 : isDark ? 0.45 : 0.28}
                stroke={isActive ? (isDark ? '#191714' : '#FFFFFF') : 'none'}
                strokeWidth={isActive ? 1.5 : 0}
              />

              {isActive && bead.dayNum && (
                <text
                  x={bead.x}
                  y={bead.y + 3.2}
                  textAnchor="middle"
                  fill={isDark ? '#141210' : '#FFFFFF'}
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {bead.dayNum}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Text rendered near the inner bead contour with comfortable clearance from every bead and halo */}
      {children && (
        <div className="absolute left-[20%] right-[20%] top-[13.5%] bottom-[42%] rounded-[22%] overflow-hidden flex flex-col items-center justify-center pointer-events-none">
          <div className="pointer-events-auto w-full max-h-full overflow-y-auto px-2 py-1 text-center">
            {children}
          </div>
        </div>
      )}

      {/* Sleek stemless Previous & Next chevrons positioned on either side of the Cross */}
      {onPrev && (
        <button
          type="button"
          onClick={onPrev}
          disabled={!canPrev}
          aria-label="Previous section"
          className="absolute left-[14%] sm:left-[16%] top-[91%] -translate-y-1/2 p-3 bg-transparent border-0 shadow-none appearance-none text-tan-800 hover:text-sky-700 active:scale-95 disabled:opacity-20 disabled:pointer-events-none transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 rounded-full"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-7 h-7 sm:w-8 sm:h-8"
            aria-hidden="true"
          >
            <path
              d="M15 4.5L7.5 12L15 19.5"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}

      {onNext && (
        <button
          type="button"
          onClick={onNext}
          aria-label={isLastStage ? 'Complete prayer' : 'Next section'}
          className="absolute right-[14%] sm:right-[16%] top-[91%] -translate-y-1/2 p-3 bg-transparent border-0 shadow-none appearance-none text-sky-700 hover:text-sky-600 active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 rounded-full"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-7 h-7 sm:w-8 sm:h-8"
            aria-hidden="true"
          >
            <path
              d="M9 4.5L16.5 12L9 19.5"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
};
