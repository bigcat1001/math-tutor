import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'cone3D' }>, 'kind'>;

export function Cone3D({ radius, height, unit = 'cm', showFormula = false }: Props) {
  const W = 280;
  const H = 220;

  const scale = Math.min((W * 0.3) / radius, (H * 0.5) / height, 3);
  const rx = Math.max(radius * scale, 10);
  const ry = rx * 0.38;
  const h = Math.min(height * scale, H * 0.6);

  const cx = W / 2;
  const apexY = H / 2 - h / 2;
  const baseY = apexY + h;

  // Slant height
  const slant = Math.sqrt(radius * radius + height * height).toFixed(2);

  return (
    <div className="widget cone3d" data-testid="cone-3d">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="圆锥体"
      >
        {/* Base ellipse (bottom) */}
        <ellipse cx={cx} cy={baseY} rx={rx} ry={ry} fill="rgba(156,92,212,0.25)" stroke="#9c5cd4" strokeWidth="1.5" />

        {/* Left side line */}
        <line x1={cx} y1={apexY} x2={cx - rx} y2={baseY} stroke="#9c5cd4" strokeWidth="1.8" />
        {/* Right side line */}
        <line x1={cx} y1={apexY} x2={cx + rx} y2={baseY} stroke="#9c5cd4" strokeWidth="1.8" />

        {/* Cone body fill (polygon - visible front half) */}
        <polygon
          points={`${cx},${apexY} ${cx - rx},${baseY} ${cx + rx},${baseY}`}
          fill="rgba(156,92,212,0.15)"
          stroke="none"
        />

        {/* Apex dot */}
        <circle cx={cx} cy={apexY} r={3} fill="#9c5cd4" />

        {/* Radius label */}
        <line x1={cx} y1={baseY} x2={cx + rx} y2={baseY} stroke="#e07b54" strokeWidth="1.2" strokeDasharray="3,2" />
        <text x={cx + rx / 2} y={baseY + 14} textAnchor="middle" fontSize="11" fill="#e07b54">
          r = {radius}{unit}
        </text>

        {/* Height label */}
        <line x1={cx} y1={apexY} x2={cx} y2={baseY} stroke="#5cbb6a" strokeWidth="1.2" strokeDasharray="3,2" />
        <line x1={cx + 10} y1={apexY} x2={cx + 10} y2={baseY} stroke="#5cbb6a" strokeWidth="1.2" />
        <line x1={cx + 5} y1={apexY} x2={cx + 15} y2={apexY} stroke="#5cbb6a" strokeWidth="1.2" />
        <line x1={cx + 5} y1={baseY} x2={cx + 15} y2={baseY} stroke="#5cbb6a" strokeWidth="1.2" />
        <text x={cx + 24} y={apexY + h / 2 + 4} textAnchor="start" fontSize="11" fill="#5cbb6a">
          h = {height}{unit}
        </text>

        {/* Slant label on right side */}
        <text
          x={cx + rx / 2 + 8}
          y={apexY + h / 2 - 8}
          textAnchor="start"
          fontSize="10"
          fill="#888"
          transform={`rotate(${-Math.atan2(h, rx) * 180 / Math.PI}, ${cx + rx / 2}, ${apexY + h / 2})`}
        >
          l = {slant}
        </text>
      </svg>

      {showFormula && (
        <p style={{ textAlign: 'center', marginTop: 4, fontWeight: 700, color: 'var(--accent)' }}>
          V = ⅓πr²h = ⅓ × π × {radius}² × {height} ≈ {(Math.PI * radius * radius * height / 3).toFixed(2)} {unit}³
        </p>
      )}
    </div>
  );
}
