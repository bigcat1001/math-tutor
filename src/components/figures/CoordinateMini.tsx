type Props = {
  points: { x: number; y: number; label: string; color?: string }[];
};

const W = 120;
const H = 120;
const PAD = 16;
const MIN = -5;
const MAX = 5;

function toSvgX(x: number): number {
  return PAD + ((x - MIN) / (MAX - MIN)) * (W - 2 * PAD);
}

function toSvgY(y: number): number {
  return H - PAD - ((y - MIN) / (MAX - MIN)) * (H - 2 * PAD);
}

export function CoordinateMini({ points }: Props) {
  const ox = toSvgX(0);
  const oy = toSvgY(0);

  return (
    <svg
      width={W} height={H}
      data-testid="coordinate-mini"
      style={{ display: 'inline-block', border: '1px solid #ddd', borderRadius: 4 }}
    >
      {/* Grid lines (major) */}
      {[-4, -2, 0, 2, 4].map(v => (
        <line key={`gx${v}`} x1={toSvgX(v)} y1={PAD} x2={toSvgX(v)} y2={H - PAD}
          stroke="#eee" strokeWidth={1} />
      ))}
      {[-4, -2, 0, 2, 4].map(v => (
        <line key={`gy${v}`} x1={PAD} y1={toSvgY(v)} x2={W - PAD} y2={toSvgY(v)}
          stroke="#eee" strokeWidth={1} />
      ))}

      {/* Axes */}
      <line x1={PAD} y1={oy} x2={W - PAD} y2={oy} stroke="#555" strokeWidth={1.5} />
      <line x1={ox} y1={PAD} x2={ox} y2={H - PAD} stroke="#555" strokeWidth={1.5} />

      {/* Points */}
      {points.map((pt, i) => {
        const sx = toSvgX(pt.x);
        const sy = toSvgY(pt.y);
        const color = pt.color ?? '#e53935';
        return (
          <g key={i}>
            <circle cx={sx} cy={sy} r={3.5} fill={color} />
            <text x={sx + 5} y={sy - 3} fontSize={9} fill={color} fontWeight="bold">
              {pt.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
