import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'quadraticPlotter' }>, 'kind'>;

const W = 280;
const H = 260;
const PAD = 30;
const X_RANGE = 5;
const Y_RANGE = 10;

function toSvgX(x: number): number {
  return PAD + ((x + X_RANGE) / (2 * X_RANGE)) * (W - 2 * PAD);
}

function toSvgY(y: number): number {
  return H - PAD - ((y + Y_RANGE) / (2 * Y_RANGE)) * (H - 2 * PAD);
}

function buildParabola(a: number, b: number, c: number): string {
  const points: string[] = [];
  const step = 0.2;
  for (let x = -X_RANGE; x <= X_RANGE; x += step) {
    const y = a * x * x + b * x + c;
    if (Math.abs(y) > Y_RANGE * 1.5) continue;
    const sx = toSvgX(x);
    const sy = toSvgY(y);
    points.push(points.length === 0 ? `M ${sx} ${sy}` : `L ${sx} ${sy}`);
  }
  return points.join(' ');
}

function formatExpr(a: number, b: number, c: number): string {
  const bStr = b === 0 ? '' : b > 0 ? ` + ${b}x` : ` - ${Math.abs(b)}x`;
  const cStr = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;
  return `y = ${a}x²${bStr}${cStr}`;
}

export function QuadraticPlotter({ a: initA, b: initB, c: initC, showVertex, showAxis }: Props) {
  const [a, setA] = useState(initA);
  const [b, setB] = useState(initB);
  const [c, setC] = useState(initC);

  const ox = toSvgX(0);
  const oy = toSvgY(0);

  // Vertex: x = -b/(2a), y = c - b²/(4a)
  const hasVertex = a !== 0;
  const vx = hasVertex ? -b / (2 * a) : 0;
  const vy = hasVertex ? c - (b * b) / (4 * a) : 0;
  const svx = toSvgX(vx);
  const svy = toSvgY(vy);

  return (
    <div className="widget" data-testid="quadratic-plotter" style={{ padding: 12 }}>
      <div style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: 8, fontSize: 14 }}>
        {formatExpr(a, b, c)}
      </div>

      <svg width={W} height={H} style={{ display: 'block', margin: '0 auto' }}>
        {/* Grid */}
        {Array.from({ length: 2 * X_RANGE + 1 }, (_, i) => -X_RANGE + i).map(v => (
          <line key={`gx${v}`} x1={toSvgX(v)} y1={PAD} x2={toSvgX(v)} y2={H - PAD}
            stroke="#eee" strokeWidth={1} />
        ))}
        {Array.from({ length: 5 }, (_, i) => -8 + i * 4).map(v => (
          <line key={`gy${v}`} x1={PAD} y1={toSvgY(v)} x2={W - PAD} y2={toSvgY(v)}
            stroke="#eee" strokeWidth={1} />
        ))}

        {/* Axes */}
        <line x1={PAD} y1={oy} x2={W - PAD} y2={oy} stroke="#333" strokeWidth={2} />
        <line x1={ox} y1={PAD} x2={ox} y2={H - PAD} stroke="#333" strokeWidth={2} />
        <polygon points={`${W - PAD},${oy} ${W - PAD - 8},${oy - 4} ${W - PAD - 8},${oy + 4}`} fill="#333" />
        <polygon points={`${ox},${PAD} ${ox - 4},${PAD + 8} ${ox + 4},${PAD + 8}`} fill="#333" />
        <text x={W - PAD + 4} y={oy + 4} fontSize={11} fill="#333">x</text>
        <text x={ox + 4} y={PAD - 2} fontSize={11} fill="#333">y</text>

        {/* Parabola */}
        <path d={buildParabola(a, b, c)} fill="none" stroke="#8e24aa" strokeWidth={2.5} />

        {/* Axis of symmetry */}
        {showAxis && hasVertex && (
          <line x1={svx} y1={PAD} x2={svx} y2={H - PAD}
            stroke="#ff9800" strokeWidth={1.5} strokeDasharray="4,3" />
        )}

        {/* Vertex point */}
        {showVertex && hasVertex && Math.abs(vx) <= X_RANGE && Math.abs(vy) <= Y_RANGE && (
          <g>
            <circle cx={svx} cy={svy} r={5} fill="#e53935" stroke="white" strokeWidth={1.5} />
            <text x={svx + 8} y={svy - 6} fontSize={10} fill="#e53935">
              ({vx % 1 === 0 ? vx : vx.toFixed(1)}, {vy % 1 === 0 ? vy : vy.toFixed(1)})
            </text>
          </g>
        )}
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6, padding: '0 8px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 12, fontWeight: 'bold' }}>a</span>
          <input aria-label="a" type="range" min="-3" max="3" step="0.5"
            value={a} onChange={e => setA(parseFloat(e.target.value))} style={{ flex: 1 }} />
          <span data-testid="a-value" style={{ width: 32, textAlign: 'right' }}>{a}</span>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 12, fontWeight: 'bold' }}>b</span>
          <input aria-label="b" type="range" min="-5" max="5" step="1"
            value={b} onChange={e => setB(parseFloat(e.target.value))} style={{ flex: 1 }} />
          <span data-testid="b-value" style={{ width: 32, textAlign: 'right' }}>{b}</span>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 12, fontWeight: 'bold' }}>c</span>
          <input aria-label="c" type="range" min="-5" max="5" step="1"
            value={c} onChange={e => setC(parseFloat(e.target.value))} style={{ flex: 1 }} />
          <span data-testid="c-value" style={{ width: 32, textAlign: 'right' }}>{c}</span>
        </label>
      </div>
    </div>
  );
}
