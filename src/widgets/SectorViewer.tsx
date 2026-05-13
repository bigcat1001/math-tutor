import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'sectorViewer' }>, 'kind'>;

export function SectorViewer({ radius, startAngle, showFormula: _showFormula = false }: Props) {
  const [angle, setAngle] = useState(startAngle);

  const W = 320;
  const H = 220;
  const cx = W / 2;
  const cy = H / 2 + 10;
  const r = Math.min(radius, 90);

  // Convert degrees to radians; 0° = right, going counter-clockwise for display
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const startRad = -Math.PI / 2; // start from top (12 o'clock)
  const endRad = startRad + toRad(angle);

  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = angle > 180 ? 1 : 0;

  const displayArcLen = ((angle / 360) * 2 * Math.PI * radius).toFixed(2);
  const displaySectorArea = ((angle / 360) * Math.PI * radius * radius).toFixed(2);

  const sectorPath =
    angle >= 360
      ? `M ${cx} ${cy} m -${r} 0 a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 -${2 * r} 0 Z`
      : `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;

  // Midpoint angle for label placement
  const midRad = startRad + toRad(angle / 2);
  const labelR = r * 0.55;
  const labelX = cx + labelR * Math.cos(midRad);
  const labelY = cy + labelR * Math.sin(midRad);

  return (
    <div className="widget sector-viewer" data-testid="sector-viewer">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="扇形演示"
      >
        {/* Sector fill */}
        <path d={sectorPath} fill="rgba(74,144,217,0.35)" stroke="#4a90d9" strokeWidth="1.5" />

        {/* Circle outline (dashed) */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#ccc" strokeWidth="1" strokeDasharray="4,3" />

        {/* Radius labels */}
        <text x={(cx + x1) / 2 - 8} y={(cy + y1) / 2} fontSize="11" fill="#555">r</text>

        {/* Angle label in center */}
        {angle > 10 && angle < 350 && (
          <text x={labelX} y={labelY + 4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#2c5fa8">
            {angle}°
          </text>
        )}

        {/* Center dot */}
        <circle cx={cx} cy={cy} r={3} fill="#333" />
      </svg>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8, padding: '0 12px' }}>
        <label htmlFor="sector-angle-slider">圆心角</label>
        <input
          id="sector-angle-slider"
          aria-label="圆心角"
          type="range"
          min={1}
          max={360}
          value={angle}
          onChange={e => setAngle(Number(e.target.value))}
          style={{ flex: 1 }}
        />
        <span data-testid="angle-value" style={{ minWidth: 40, fontWeight: 'bold', color: '#4a90d9' }}>
          {angle}°
        </span>
      </div>

      {(
        <div style={{ textAlign: 'center', marginTop: 8, fontSize: 13, color: '#444' }}>
          <span style={{ marginRight: 16 }}>
            <span style={{ color: '#888' }}>弧长</span> ≈ {displayArcLen}
          </span>
          <span>
            <span style={{ color: '#888' }}>扇形面积</span> ≈ {displaySectorArea}
          </span>
        </div>
      )}
    </div>
  );
}
