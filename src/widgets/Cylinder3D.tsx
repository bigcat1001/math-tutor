import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'cylinder3D' }>, 'kind'>;

export function Cylinder3D({ radius, height, unit = 'cm', showFormula = false }: Props) {
  const W = 280;
  const H = 220;

  // Visual dimensions (scaled to fit SVG)
  const scale = Math.min((W * 0.3) / radius, (H * 0.5) / height, 3);
  const rx = Math.max(radius * scale, 10);
  const ry = rx * 0.38; // perspective compression
  const h = Math.min(height * scale, H * 0.65);

  const cx = W / 2;
  const topY = H / 2 - h / 2;
  const botY = topY + h;

  return (
    <div className="widget cylinder3d" data-testid="cylinder-3d">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="圆柱体"
      >
        {/* Bottom ellipse (visible background) */}
        <ellipse cx={cx} cy={botY} rx={rx} ry={ry} fill="rgba(74,144,217,0.25)" stroke="#4a90d9" strokeWidth="1.5" />

        {/* Side rectangle (cylinder body) */}
        <rect
          x={cx - rx}
          y={topY}
          width={rx * 2}
          height={h}
          fill="rgba(74,144,217,0.15)"
          stroke="none"
        />
        {/* Left edge */}
        <line x1={cx - rx} y1={topY} x2={cx - rx} y2={botY} stroke="#4a90d9" strokeWidth="1.5" />
        {/* Right edge */}
        <line x1={cx + rx} y1={topY} x2={cx + rx} y2={botY} stroke="#4a90d9" strokeWidth="1.5" />

        {/* Top ellipse */}
        <ellipse cx={cx} cy={topY} rx={rx} ry={ry} fill="rgba(74,144,217,0.45)" stroke="#4a90d9" strokeWidth="1.5" />

        {/* Radius label */}
        <line x1={cx} y1={topY} x2={cx + rx} y2={topY} stroke="#e07b54" strokeWidth="1.2" strokeDasharray="3,2" />
        <text x={cx + rx / 2} y={topY - 6} textAnchor="middle" fontSize="11" fill="#e07b54">
          r = {radius}{unit}
        </text>

        {/* Height label */}
        <line x1={cx + rx + 14} y1={topY} x2={cx + rx + 14} y2={botY} stroke="#5cbb6a" strokeWidth="1.2" />
        <line x1={cx + rx + 9} y1={topY} x2={cx + rx + 19} y2={topY} stroke="#5cbb6a" strokeWidth="1.2" />
        <line x1={cx + rx + 9} y1={botY} x2={cx + rx + 19} y2={botY} stroke="#5cbb6a" strokeWidth="1.2" />
        <text x={cx + rx + 28} y={topY + h / 2 + 4} textAnchor="start" fontSize="11" fill="#5cbb6a">
          h = {height}{unit}
        </text>
      </svg>

      {showFormula && (
        <p style={{ textAlign: 'center', marginTop: 4, fontWeight: 700, color: 'var(--accent)' }}>
          V = πr²h = π × {radius}² × {height} ≈ {(Math.PI * radius * radius * height).toFixed(2)} {unit}³
        </p>
      )}
    </div>
  );
}
