import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'coordinatePlane' }>, 'kind'>;

const W = 280;
const H = 280;
const PAD = 30;

function toSvgX(x: number, xMin: number, xMax: number): number {
  return PAD + ((x - xMin) / (xMax - xMin)) * (W - 2 * PAD);
}

function toSvgY(y: number, yMin: number, yMax: number): number {
  return H - PAD - ((y - yMin) / (yMax - yMin)) * (H - 2 * PAD);
}

export function CoordinatePlane({
  xMin, xMax, yMin, yMax, points, showGrid = true, showAxes = true,
}: Props) {
  const gridLines: React.ReactNode[] = [];
  if (showGrid) {
    for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
      const sx = toSvgX(x, xMin, xMax);
      gridLines.push(
        <line key={`gx${x}`} x1={sx} y1={PAD} x2={sx} y2={H - PAD}
          stroke="#ddd" strokeWidth={1} />
      );
    }
    for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
      const sy = toSvgY(y, yMin, yMax);
      gridLines.push(
        <line key={`gy${y}`} x1={PAD} y1={sy} x2={W - PAD} y2={sy}
          stroke="#ddd" strokeWidth={1} />
      );
    }
  }

  const ox = toSvgX(0, xMin, xMax);
  const oy = toSvgY(0, yMin, yMax);

  return (
    <div className="widget" data-testid="coordinate-plane">
      <svg width={W} height={H} style={{ display: 'block', margin: '0 auto' }}>
        {showGrid && <g data-testid="grid">{gridLines}</g>}

        {showAxes && (
          <g data-testid="axes">
            {/* x axis */}
            <line x1={PAD} y1={oy} x2={W - PAD} y2={oy} stroke="#333" strokeWidth={2} />
            {/* y axis */}
            <line x1={ox} y1={PAD} x2={ox} y2={H - PAD} stroke="#333" strokeWidth={2} />
            {/* arrowheads */}
            <polygon points={`${W - PAD},${oy} ${W - PAD - 8},${oy - 4} ${W - PAD - 8},${oy + 4}`} fill="#333" />
            <polygon points={`${ox},${PAD} ${ox - 4},${PAD + 8} ${ox + 4},${PAD + 8}`} fill="#333" />
            {/* axis labels */}
            <text x={W - PAD + 4} y={oy + 4} fontSize={12} fill="#333">x</text>
            <text x={ox + 4} y={PAD - 4} fontSize={12} fill="#333">y</text>
            {/* tick marks and numbers */}
            {Array.from({ length: xMax - xMin + 1 }, (_, i) => xMin + i)
              .filter(x => x !== 0)
              .map(x => {
                const sx = toSvgX(x, xMin, xMax);
                return (
                  <g key={`xtick${x}`}>
                    <line x1={sx} y1={oy - 3} x2={sx} y2={oy + 3} stroke="#333" strokeWidth={1} />
                    <text x={sx} y={oy + 14} textAnchor="middle" fontSize={9} fill="#555">{x}</text>
                  </g>
                );
              })}
            {Array.from({ length: yMax - yMin + 1 }, (_, i) => yMin + i)
              .filter(y => y !== 0)
              .map(y => {
                const sy = toSvgY(y, yMin, yMax);
                return (
                  <g key={`ytick${y}`}>
                    <line x1={ox - 3} y1={sy} x2={ox + 3} y2={sy} stroke="#333" strokeWidth={1} />
                    <text x={ox - 8} y={sy + 4} textAnchor="end" fontSize={9} fill="#555">{y}</text>
                  </g>
                );
              })}
            <text x={ox - 10} y={oy + 14} fontSize={9} fill="#555">0</text>
          </g>
        )}

        {/* Points */}
        {points.map((pt, i) => {
          const sx = toSvgX(pt.x, xMin, xMax);
          const sy = toSvgY(pt.y, yMin, yMax);
          const color = pt.color ?? '#e53935';
          return (
            <g key={i}>
              <circle cx={sx} cy={sy} r={5} fill={color} stroke="white" strokeWidth={1.5} />
              <text x={sx + 8} y={sy - 6} fontSize={12} fill={color} fontWeight="bold">
                {pt.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
