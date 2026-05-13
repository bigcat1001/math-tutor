import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'cylinderUnfold' }>, 'kind'>;
type Phase = 'init' | 'unfolded';

export function CylinderUnfold({ radius, height, unit = 'cm' }: Props) {
  const [phase, setPhase] = useState<Phase>('init');

  const W = 340;
  const H = 240;

  // Scaled dims
  const scale = Math.min((W * 0.25) / radius, (H * 0.45) / height, 3);
  const rx = Math.max(radius * scale, 10);
  const ry = rx * 0.38;
  const h = Math.min(height * scale, H * 0.55);

  // Cylinder centered
  const cx = W / 2;
  const topY = H / 2 - h / 2 - 20;
  const botY = topY + h;

  // Unfolded rectangle: width = 2πr (scaled), height = h
  const rectW = 2 * Math.PI * rx;
  const rectX = (W - rectW) / 2;
  const rectY = 20;

  const circumference = (2 * Math.PI * radius).toFixed(2);

  return (
    <div className="widget cylinder-unfold" data-testid="cylinder-unfold">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto', overflow: 'visible' }}
        role="img"
        aria-label="圆柱展开"
      >
        {phase === 'init' ? (
          /* Cylinder view */
          <>
            <ellipse cx={cx} cy={botY} rx={rx} ry={ry} fill="rgba(74,144,217,0.25)" stroke="#4a90d9" strokeWidth="1.5" />
            <rect x={cx - rx} y={topY} width={rx * 2} height={h} fill="rgba(74,144,217,0.15)" stroke="none" />
            <line x1={cx - rx} y1={topY} x2={cx - rx} y2={botY} stroke="#4a90d9" strokeWidth="1.5" />
            <line x1={cx + rx} y1={topY} x2={cx + rx} y2={botY} stroke="#4a90d9" strokeWidth="1.5" />
            <ellipse cx={cx} cy={topY} rx={rx} ry={ry} fill="rgba(74,144,217,0.45)" stroke="#4a90d9" strokeWidth="1.5" />
            <text x={cx} y={H - 10} textAnchor="middle" fontSize="11" fill="#666">
              r={radius}{unit}, h={height}{unit}
            </text>
          </>
        ) : (
          /* Unfolded view */
          <>
            {/* Lateral surface rectangle */}
            <rect
              x={rectX}
              y={rectY + 30}
              width={rectW}
              height={h}
              fill="rgba(74,144,217,0.25)"
              stroke="#4a90d9"
              strokeWidth="1.5"
              style={{ transition: 'all 0.6s ease-out' }}
            />
            {/* Width annotation (= 2πr) */}
            <line x1={rectX} y1={rectY + 20} x2={rectX + rectW} y2={rectY + 20} stroke="#e07b54" strokeWidth="1" />
            <line x1={rectX} y1={rectY + 15} x2={rectX} y2={rectY + 25} stroke="#e07b54" strokeWidth="1" />
            <line x1={rectX + rectW} y1={rectY + 15} x2={rectX + rectW} y2={rectY + 25} stroke="#e07b54" strokeWidth="1" />
            <text x={rectX + rectW / 2} y={rectY + 14} textAnchor="middle" fontSize="11" fill="#e07b54">
              长 = 2πr ≈ {circumference}{unit}
            </text>

            {/* Height annotation */}
            <line x1={rectX + rectW + 12} y1={rectY + 30} x2={rectX + rectW + 12} y2={rectY + 30 + h} stroke="#5cbb6a" strokeWidth="1" />
            <text x={rectX + rectW + 22} y={rectY + 30 + h / 2 + 4} textAnchor="start" fontSize="11" fill="#5cbb6a">
              宽={height}{unit}
            </text>

            {/* Two circular bases */}
            <ellipse cx={rectX - rx - 8} cy={rectY + 30 + h / 2} rx={rx} ry={ry} fill="rgba(74,144,217,0.45)" stroke="#4a90d9" strokeWidth="1.5" />
            <ellipse cx={rectX + rectW + rx + 8} cy={rectY + 30 + h / 2} rx={rx} ry={ry} fill="rgba(74,144,217,0.45)" stroke="#4a90d9" strokeWidth="1.5" />

            {/* Surface area formula */}
            <text x={W / 2} y={rectY + 30 + h + 24} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#e07b54">
              表面积 = 2πr² + 2πrh
            </text>
          </>
        )}
      </svg>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={() => setPhase('unfolded')} disabled={phase === 'unfolded'}>▶ 展开</button>
        <button onClick={() => setPhase('init')}>⟲</button>
      </div>
    </div>
  );
}
