import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'linearFunctionPlotter' }>, 'kind'>;

const W = 280;
const H = 280;
const PAD = 30;
const X_RANGE = 5;
const Y_RANGE = 8;

function toSvgX(x: number): number {
  return PAD + ((x + X_RANGE) / (2 * X_RANGE)) * (W - 2 * PAD);
}

function toSvgY(y: number): number {
  return H - PAD - ((y + Y_RANGE) / (2 * Y_RANGE)) * (H - 2 * PAD);
}

export function LinearFunctionPlotter({ initialK, initialB, showAnnotations: _showAnnotations }: Props) {
  const [k, setK] = useState(initialK);
  const [b, setB] = useState(initialB);

  const x1 = -X_RANGE;
  const x2 = X_RANGE;
  const y1 = k * x1 + b;
  const y2 = k * x2 + b;

  const sx1 = toSvgX(x1);
  const sy1 = toSvgY(y1);
  const sx2 = toSvgX(x2);
  const sy2 = toSvgY(y2);

  const ox = toSvgX(0);
  const oy = toSvgY(0);

  const bSign = b >= 0 ? '+' : '';

  return (
    <div className="widget" data-testid="linear-function-plotter" style={{ padding: 12 }}>
      <div style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: 8, fontSize: 16 }}>
        y = <span data-testid="k-value">{k}</span>x {bSign}<span data-testid="b-value">{b}</span>
      </div>

      <svg width={W} height={H} style={{ display: 'block', margin: '0 auto' }}>
        {/* Grid */}
        {Array.from({ length: 2 * X_RANGE + 1 }, (_, i) => -X_RANGE + i).map(x => (
          <line key={`gx${x}`} x1={toSvgX(x)} y1={PAD} x2={toSvgX(x)} y2={H - PAD}
            stroke="#eee" strokeWidth={1} />
        ))}
        {Array.from({ length: 2 * Y_RANGE + 1 }, (_, i) => -Y_RANGE + i).map(y => (
          <line key={`gy${y}`} x1={PAD} y1={toSvgY(y)} x2={W - PAD} y2={toSvgY(y)}
            stroke="#eee" strokeWidth={1} />
        ))}

        {/* Axes */}
        <line x1={PAD} y1={oy} x2={W - PAD} y2={oy} stroke="#333" strokeWidth={2} />
        <line x1={ox} y1={PAD} x2={ox} y2={H - PAD} stroke="#333" strokeWidth={2} />
        <polygon points={`${W - PAD},${oy} ${W - PAD - 8},${oy - 4} ${W - PAD - 8},${oy + 4}`} fill="#333" />
        <polygon points={`${ox},${PAD} ${ox - 4},${PAD + 8} ${ox + 4},${PAD + 8}`} fill="#333" />
        <text x={W - PAD + 4} y={oy + 4} fontSize={11} fill="#333">x</text>
        <text x={ox + 4} y={PAD - 2} fontSize={11} fill="#333">y</text>

        {/* Line */}
        <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke="#1e88e5" strokeWidth={2.5} />
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8, padding: '0 8px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 12, fontWeight: 'bold' }}>k</span>
          <input
            aria-label="k"
            type="range" min="-5" max="5" step="0.5"
            value={k}
            onChange={e => setK(parseFloat(e.target.value))}
            style={{ flex: 1 }}
          />
          <span style={{ width: 32, textAlign: 'right' }}>{k}</span>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 12, fontWeight: 'bold' }}>b</span>
          <input
            aria-label="b"
            type="range" min="-5" max="5" step="0.5"
            value={b}
            onChange={e => setB(parseFloat(e.target.value))}
            style={{ flex: 1 }}
          />
          <span style={{ width: 32, textAlign: 'right' }}>{b}</span>
        </label>
      </div>
    </div>
  );
}
