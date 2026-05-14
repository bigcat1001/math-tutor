import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'forceVectors' }>, 'kind'>;

const CX = 200;
const CY = 160;
const SCALE = 2.5; // pixels per unit force

function Arrow({
  dx,
  dy,
  label,
  color,
  markerId,
  dashed = false,
}: {
  dx: number;
  dy: number;
  label: string;
  color: string;
  markerId: string;
  dashed?: boolean;
}) {
  const px = dx * SCALE;
  const py = -dy * SCALE; // SVG y is flipped
  const len = Math.sqrt(px * px + py * py);
  if (len < 1) return null;

  return (
    <g>
      <defs>
        <marker
          id={markerId}
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="3"
          orient="auto"
        >
          <path d="M0,0 L0,6 L8,3 z" fill={color} />
        </marker>
      </defs>
      <line
        x1={CX}
        y1={CY}
        x2={CX + px}
        y2={CY + py}
        stroke={color}
        strokeWidth={dashed ? 2 : 2.5}
        strokeDasharray={dashed ? '5 3' : undefined}
        markerEnd={`url(#${markerId})`}
      />
      <text
        x={CX + px * 1.12}
        y={CY + py * 1.12}
        fontSize="13"
        fill={color}
        fontWeight="600"
        textAnchor="middle"
        dominantBaseline="middle"
      >
        {label}
      </text>
    </g>
  );
}

export function ForceVectors({ forces, objectLabel = '物体' }: Props) {
  const resultX = forces.reduce((s, f) => s + f.dx, 0);
  const resultY = forces.reduce((s, f) => s + f.dy, 0);
  const resultMag = Math.sqrt(resultX * resultX + resultY * resultY);

  const COLORS = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa'];

  return (
    <div data-testid="force-vectors" className="widget" style={{ padding: '12px 10px', maxWidth: 440 }}>
      <svg
        viewBox="0 0 400 320"
        style={{ width: '100%', maxWidth: 400, display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="力的合成图"
      >
        {/* Grid lines (faint) */}
        <line x1="200" y1="0" x2="200" y2="320" stroke="#e0e0e0" strokeWidth="1" />
        <line x1="0" y1="160" x2="400" y2="160" stroke="#e0e0e0" strokeWidth="1" />

        {/* Individual force arrows */}
        {forces.map((f, i) => (
          <Arrow
            key={i}
            dx={f.dx}
            dy={f.dy}
            label={f.label}
            color={f.color ?? COLORS[i % COLORS.length]!}
            markerId={`arrow-${i}`}
          />
        ))}

        {/* Resultant force arrow (dashed) */}
        {resultMag > 0.5 && (
          <Arrow
            dx={resultX}
            dy={resultY}
            label="合力"
            color="#555"
            markerId="arrow-result"
            dashed={true}
          />
        )}

        {/* Object */}
        <rect x={CX - 18} y={CY - 18} width="36" height="36" rx="6"
          fill="#fff9c4" stroke="#f9a825" strokeWidth="2" />
        <text x={CX} y={CY + 1} fontSize="12" textAnchor="middle"
          dominantBaseline="middle" fill="#555" fontWeight="600">
          {objectLabel}
        </text>
      </svg>

      <div
        data-testid="resultant-display"
        style={{
          textAlign: 'center',
          marginTop: 6,
          fontSize: 14,
          color: '#444',
          background: '#f5f5f5',
          borderRadius: 8,
          padding: '6px 12px',
        }}
      >
        合力 F = ({resultX.toFixed(1)}, {resultY.toFixed(1)})
        &nbsp; |合力| = <strong>{resultMag.toFixed(1)}</strong>
      </div>
    </div>
  );
}
