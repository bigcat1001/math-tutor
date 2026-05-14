import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'circleTheorems' }>, 'kind'>;

const CX = 150;
const CY = 120;
const R = 90;

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function polarPoint(cx: number, cy: number, r: number, angleDeg: number): [number, number] {
  return [
    cx + r * Math.cos(degToRad(angleDeg)),
    cy + r * Math.sin(degToRad(angleDeg)),
  ];
}

export function CircleTheorems({ centerAngle: initCenterAngle = 60 }: Props) {
  const [centerAngle, setCenterAngle] = useState(initCenterAngle);
  const inscribedAngle = centerAngle / 2;

  // Arc endpoints: A and B on circle, symmetric around top (270°)
  const halfArc = centerAngle / 2;
  const arcStart = 270 - halfArc;
  const arcEnd = 270 + halfArc;

  const [ax, ay] = polarPoint(CX, CY, R, arcStart);
  const [bx, by] = polarPoint(CX, CY, R, arcEnd);

  // Inscribed angle vertex: bottom of circle (90°)
  const [px, py] = polarPoint(CX, CY, R, 90);

  // SVG arc: large-arc flag depends on angle
  const largeArc = centerAngle > 180 ? 1 : 0;

  return (
    <div className="widget" data-testid="circle-theorems" style={{ padding: 12 }}>
      <svg width={300} height={260} style={{ display: 'block', margin: '0 auto' }}>
        {/* Circle */}
        <circle cx={CX} cy={CY} r={R} fill="#f3f8ff" stroke="#1e88e5" strokeWidth={2} />

        {/* Arc AB (the intercepted arc) */}
        <path
          d={`M ${ax} ${ay} A ${R} ${R} 0 ${largeArc} 1 ${bx} ${by}`}
          fill="none" stroke="#e53935" strokeWidth={3}
        />

        {/* Central angle: center O to A and B */}
        <line x1={CX} y1={CY} x2={ax} y2={ay} stroke="#43a047" strokeWidth={2} />
        <line x1={CX} y1={CY} x2={bx} y2={by} stroke="#43a047" strokeWidth={2} />

        {/* Inscribed angle: P to A and B */}
        <line x1={px} y1={py} x2={ax} y2={ay} stroke="#8e24aa" strokeWidth={2} />
        <line x1={px} y1={py} x2={bx} y2={by} stroke="#8e24aa" strokeWidth={2} />

        {/* Points */}
        <circle cx={CX} cy={CY} r={4} fill="#43a047" />
        <text x={CX - 14} y={CY - 6} fontSize={13} fill="#43a047" fontWeight="bold">O</text>

        <circle cx={ax} cy={ay} r={4} fill="#e53935" />
        <text x={ax - 14} y={ay} fontSize={13} fill="#e53935" fontWeight="bold">A</text>

        <circle cx={bx} cy={by} r={4} fill="#e53935" />
        <text x={bx + 6} y={by} fontSize={13} fill="#e53935" fontWeight="bold">B</text>

        <circle cx={px} cy={py} r={4} fill="#8e24aa" />
        <text x={px - 8} y={py + 16} fontSize={13} fill="#8e24aa" fontWeight="bold">P</text>

        {/* Angle labels */}
        <text x={CX + 10} y={CY + 26} fontSize={11} fill="#43a047">
          ∠AOB = <tspan data-testid="center-angle">{centerAngle}</tspan>°
        </text>
        <text x={px + 10} y={py - 8} fontSize={11} fill="#8e24aa">
          ∠APB = <tspan data-testid="inscribed-angle">{inscribedAngle}</tspan>°
        </text>
      </svg>

      <div style={{ padding: '0 8px', marginTop: 6 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13 }}>圆心角</span>
          <input
            aria-label="圆心角"
            type="range" min="20" max="300" step="10"
            value={centerAngle}
            onChange={e => setCenterAngle(parseInt(e.target.value, 10))}
            style={{ flex: 1 }}
          />
          <span style={{ width: 36, textAlign: 'right' }}>{centerAngle}°</span>
        </label>
      </div>

      <div style={{
        marginTop: 10, padding: '8px 12px',
        background: '#f3f8ff', borderRadius: 6, fontSize: 13,
        textAlign: 'center', color: '#333',
      }}>
        圆周角 = 同弧所对圆心角的一半
      </div>
    </div>
  );
}
