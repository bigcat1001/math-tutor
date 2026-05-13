import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'pythagorasVisual' }>, 'kind'>;

export function PythagorasVisual({ a, b }: Props) {
  const [played, setPlayed] = useState(false);

  const c2 = a * a + b * b;
  const c = Math.sqrt(c2);

  // SVG layout:
  // Triangle placed with right angle at bottom-left.
  // Origin of triangle: (ox, oy) — bottom-left corner (right angle).
  // The triangle occupies: (ox,oy) → (ox+a*scale, oy) → (ox, oy-b*scale)
  const scale = 28;
  const ox = 180;
  const oy = 260;

  const ax = ox + a * scale;
  const ay = oy;
  const bx = ox;
  const by = oy - b * scale;

  // Square on side a (bottom): downward
  const sqAPoints = [
    [ox, oy],
    [ax, ay],
    [ax, ay + a * scale],
    [ox, oy + a * scale],
  ];

  // Square on side b (left): leftward
  const sqBPoints = [
    [ox, oy],
    [bx, by],
    [bx - b * scale, by],
    [ox - b * scale, oy],
  ];

  // Square on hypotenuse c (upper-right):
  // Direction vector along c: (ax - bx, ay - by) normalised
  const cdx = ax - bx;
  const cdy = ay - by;
  const cLen = Math.sqrt(cdx * cdx + cdy * cdy);
  const cnx = cdx / cLen;   // unit along hyp
  const cny = cdy / cLen;
  const cpx = -cny;          // unit perp (outward)
  const cpp = cnx;
  const cSide = c * scale;
  const sqCPoints = [
    [bx, by],
    [ax, ay],
    [ax + cpx * cSide, ay + cpp * cSide],
    [bx + cpx * cSide, by + cpp * cSide],
  ];

  const ptStr = (pts: number[][]) => pts.map(p => `${p[0]},${p[1]}`).join(' ');

  return (
    <div data-testid="pythagoras-visual" style={{ padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
      <svg width={500} height={380} style={{ display: 'block', margin: '0 auto' }}>
        {/* Square on a */}
        <polygon
          data-testid="square-a"
          points={ptStr(sqAPoints)}
          fill="#b3d9ff"
          stroke="#0066cc"
          strokeWidth={1.5}
        />
        <text x={(sqAPoints[0][0] + sqAPoints[2][0]) / 2} y={(sqAPoints[0][1] + sqAPoints[2][1]) / 2}
          textAnchor="middle" dominantBaseline="middle" fontSize={13} fill="#004">
          a²={a * a}
        </text>

        {/* Square on b */}
        <polygon
          data-testid="square-b"
          points={ptStr(sqBPoints)}
          fill={played ? '#ffe5b3' : '#ffd199'}
          stroke="#cc6600"
          strokeWidth={1.5}
          style={{ transition: 'fill 0.5s' }}
        />
        <text x={(sqBPoints[0][0] + sqBPoints[2][0]) / 2} y={(sqBPoints[0][1] + sqBPoints[2][1]) / 2}
          textAnchor="middle" dominantBaseline="middle" fontSize={13} fill="#640">
          b²={b * b}
        </text>

        {/* Square on c */}
        <polygon
          data-testid="square-c"
          points={ptStr(sqCPoints)}
          fill="#d4f7d4"
          stroke="#0a8"
          strokeWidth={1.5}
        />
        <text x={(sqCPoints[0][0] + sqCPoints[2][0]) / 2} y={(sqCPoints[0][1] + sqCPoints[2][1]) / 2}
          textAnchor="middle" dominantBaseline="middle" fontSize={13} fill="#060">
          c²={c2}
        </text>

        {/* Triangle */}
        <polygon
          points={`${ox},${oy} ${ax},${ay} ${bx},${by}`}
          fill="#fafafa"
          stroke="#333"
          strokeWidth={2}
        />
        {/* Right angle mark */}
        <polyline
          points={`${ox + 10},${oy} ${ox + 10},${oy - 10} ${ox},${oy - 10}`}
          fill="none"
          stroke="#333"
          strokeWidth={1.5}
        />

        {/* Side labels */}
        <text x={(ox + ax) / 2} y={oy + 18} textAnchor="middle" fontSize={14} fill="#333">a={a}</text>
        <text x={ox - 22} y={(oy + by) / 2} textAnchor="middle" fontSize={14} fill="#333">b={b}</text>
        <text x={(ax + bx) / 2 + 22} y={(ay + by) / 2 - 10} textAnchor="middle" fontSize={14} fill="#0a8">
          c={c % 1 === 0 ? c : c.toFixed(2)}
        </text>
      </svg>

      {/* Formula display after play */}
      {played && (
        <div style={{
          marginTop: 8,
          padding: '10px 16px',
          background: '#e8f8e8',
          border: '2px solid #0a8',
          borderRadius: 6,
          textAlign: 'center',
          fontFamily: 'serif',
          fontSize: 18,
          fontWeight: 'bold',
          color: '#0a8',
        }}>
          c² = a² + b² = {a * a} + {b * b} = {c2}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
        <button onClick={() => setPlayed(true)} disabled={played}>▶ 演示</button>
        <button onClick={() => setPlayed(false)} disabled={!played}>⟲</button>
      </div>
    </div>
  );
}
