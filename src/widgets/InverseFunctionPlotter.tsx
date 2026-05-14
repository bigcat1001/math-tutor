import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'inverseFunctionPlotter' }>, 'kind'>;

const W = 280;
const H = 280;
const PAD = 30;
const RANGE = 5;

function toSvgX(x: number): number {
  return PAD + ((x + RANGE) / (2 * RANGE)) * (W - 2 * PAD);
}

function toSvgY(y: number): number {
  return H - PAD - ((y + RANGE) / (2 * RANGE)) * (H - 2 * PAD);
}

function buildPath(k: number, positive: boolean): string {
  const xs: number[] = [];
  const step = 0.1;
  const start = positive ? 0.2 : -RANGE;
  const end = positive ? RANGE : -0.2;
  for (let x = start; x <= end; x += step) {
    xs.push(x);
  }
  if (xs.length === 0) return '';
  return xs.map((x, i) => {
    const y = k / x;
    if (Math.abs(y) > RANGE * 1.5) return '';
    const sx = toSvgX(x);
    const sy = toSvgY(y);
    return i === 0 ? `M ${sx} ${sy}` : `L ${sx} ${sy}`;
  }).filter(Boolean).join(' ');
}

export function InverseFunctionPlotter({ initialK }: Props) {
  const [k, setK] = useState(initialK);

  const ox = toSvgX(0);
  const oy = toSvgY(0);

  const quadrantInfo = k > 0
    ? '第一、第三象限'
    : k < 0
    ? '第二、第四象限'
    : '（k=0，无双曲线）';

  return (
    <div className="widget" data-testid="inverse-function-plotter" style={{ padding: 12 }}>
      <div style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: 8, fontSize: 16 }}>
        y = <span data-testid="k-value">{k}</span>/x
      </div>

      <svg width={W} height={H} style={{ display: 'block', margin: '0 auto' }}>
        {/* Grid */}
        {Array.from({ length: 2 * RANGE + 1 }, (_, i) => -RANGE + i).map(v => (
          <line key={`gx${v}`} x1={toSvgX(v)} y1={PAD} x2={toSvgX(v)} y2={H - PAD}
            stroke="#eee" strokeWidth={1} />
        ))}
        {Array.from({ length: 2 * RANGE + 1 }, (_, i) => -RANGE + i).map(v => (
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

        {/* Hyperbola: two branches */}
        {k !== 0 && (
          <>
            <path d={buildPath(k, true)} fill="none" stroke="#e53935" strokeWidth={2.5} />
            <path d={buildPath(k, false)} fill="none" stroke="#e53935" strokeWidth={2.5} />
          </>
        )}
      </svg>

      <div style={{ padding: '0 8px', marginTop: 8 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 12, fontWeight: 'bold' }}>k</span>
          <input
            aria-label="k"
            type="range" min="-5" max="5" step="1"
            value={k}
            onChange={e => setK(parseInt(e.target.value, 10))}
            style={{ flex: 1 }}
          />
          <span style={{ width: 32, textAlign: 'right' }}>{k}</span>
        </label>
      </div>

      <div
        data-testid="quadrant-info"
        style={{ marginTop: 8, textAlign: 'center', color: '#555', fontSize: 13 }}
      >
        双曲线在{quadrantInfo}
      </div>
    </div>
  );
}
