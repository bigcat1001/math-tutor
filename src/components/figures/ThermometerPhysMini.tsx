import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'thermometerPhysMini' }>, 'type'>;

const TEMP_MIN = -20;
const TEMP_MAX = 120;
const SVG_W = 90, SVG_H = 180;
// tube geometry
const TUBE_X = 30, TUBE_WIDTH = 16;
const BULB_CY = 158, BULB_R = 12;
const TUBE_TOP = 20, TUBE_BOT = BULB_CY - BULB_R; // y coords
const TUBE_H = TUBE_BOT - TUBE_TOP;

function mercuryColor(tempC: number): string {
  if (tempC < 0) return '#42a5f5';  // blue
  if (tempC > 50) return '#e53935'; // red
  return '#7e57c2';                  // purple
}

export function ThermometerPhysMini({ tempC, stateLabel }: Props) {
  const clipped = Math.max(TEMP_MIN, Math.min(TEMP_MAX, tempC));
  const ratio = (clipped - TEMP_MIN) / (TEMP_MAX - TEMP_MIN);
  const fillH = ratio * TUBE_H;
  const fillY = TUBE_BOT - fillH;
  const color = mercuryColor(clipped);

  // scale tick marks: every 20°C
  const ticks: { y: number; label: string }[] = [];
  for (let t = TEMP_MIN; t <= TEMP_MAX; t += 20) {
    const r = (t - TEMP_MIN) / (TEMP_MAX - TEMP_MIN);
    const y = TUBE_BOT - r * TUBE_H;
    ticks.push({ y, label: `${t}` });
  }

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      width={SVG_W}
      height={SVG_H}
      data-testid="figure-thermometerPhysMini"
      aria-label={`温度计: ${tempC}°C`}
      style={{ display: 'block', margin: '8px auto' }}
    >
      {/* tube outline */}
      <rect
        x={TUBE_X} y={TUBE_TOP}
        width={TUBE_WIDTH} height={TUBE_H}
        rx={TUBE_WIDTH / 2} ry={TUBE_WIDTH / 2}
        fill="#e0e0e0" stroke="#9e9e9e" strokeWidth={1.5}
      />
      {/* mercury fill */}
      <rect
        x={TUBE_X + 3} y={fillY}
        width={TUBE_WIDTH - 6} height={fillH}
        fill={color}
        rx={3}
      />
      {/* bulb */}
      <circle cx={TUBE_X + TUBE_WIDTH / 2} cy={BULB_CY} r={BULB_R}
              fill={color} stroke="#9e9e9e" strokeWidth={1.5} />

      {/* tick marks */}
      {ticks.map(({ y, label }, i) => (
        <g key={i}>
          <line x1={TUBE_X - 4} y1={y} x2={TUBE_X} y2={y} stroke="#666" strokeWidth={1} />
          <text x={TUBE_X - 6} y={y + 4} textAnchor="end" fontSize={9} fill="#555">{label}</text>
        </g>
      ))}

      {/* current temp label */}
      <text x={TUBE_X + TUBE_WIDTH + 4} y={fillY + 4} fontSize={10} fill={color} fontWeight={700}>
        {tempC}°C
      </text>

      {/* stateLabel */}
      {stateLabel && (
        <text
          x={TUBE_X + TUBE_WIDTH + 4}
          y={fillY + 16}
          fontSize={10}
          fill="#5d4037"
          data-testid="thermo-state-label"
        >
          {stateLabel}
        </text>
      )}
    </svg>
  );
}
