import type { FC } from 'react';

type Props = {
  radius: number;
  showDiameter?: boolean;
  showCircumference?: boolean;
  centerLabel?: string;
};

const CX = 100;
const CY = 100;
const W = 200;
const H = 200;

export const CircleMini: FC<Props> = ({ radius, showDiameter, showCircumference, centerLabel }) => {
  const circ = 2 * Math.PI * radius;

  return (
    <div data-testid="circle-mini" style={{ margin: '8px auto', maxWidth: W }}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img">
        {/* Circumference dashed animation */}
        {showCircumference && (
          <circle
            cx={CX}
            cy={CY}
            r={radius}
            fill="none"
            stroke="#0a8"
            strokeWidth="2.5"
            strokeDasharray={`${circ}`}
            strokeDashoffset={circ}
          >
            <animate
              attributeName="stroke-dashoffset"
              from={circ}
              to={0}
              dur="1.5s"
              repeatCount="indefinite"
            />
          </circle>
        )}

        {/* Base circle outline */}
        {!showCircumference && (
          <circle cx={CX} cy={CY} r={radius} fill="none" stroke="#333" strokeWidth="1.5" />
        )}

        {/* Diameter line */}
        {showDiameter && (
          <>
            <line
              x1={CX - radius}
              y1={CY}
              x2={CX + radius}
              y2={CY}
              stroke="#e55"
              strokeWidth="1.5"
            />
            <text x={CX} y={CY - 6} textAnchor="middle" fontSize="11" fill="#e55">
              d=2r
            </text>
          </>
        )}

        {/* Radius line: center → right edge */}
        <line x1={CX} y1={CY} x2={CX + radius} y2={CY} stroke="#555" strokeWidth="1.5" strokeDasharray="4 2" />
        <text x={CX + radius / 2} y={CY + 14} textAnchor="middle" fontSize="11" fill="#555">
          r
        </text>

        {/* Center point */}
        <circle cx={CX} cy={CY} r="3" fill="#333" />

        {/* Center label */}
        {centerLabel ? (
          <text x={CX - 8} y={CY - 6} textAnchor="middle" fontSize="12" fill="#333" fontWeight="bold">
            {centerLabel}
          </text>
        ) : (
          <text x={CX - 8} y={CY - 6} textAnchor="middle" fontSize="11" fill="#666">
            O
          </text>
        )}
      </svg>
    </div>
  );
};
