import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'magneticField' }>, 'kind'>;

type Mode = 'bar' | 'currentWire' | 'solenoid';

const W = 380;
const H = 260;

// ---- Bar magnet field lines ----
function BarMagnetField() {
  // Magnet in center
  const magW = 120;
  const magH = 30;
  const cx = W / 2;
  const cy = H / 2;
  const halfW = magW / 2;

  // Field line paths: simple arcs from N pole (right) looping around to S pole (left)
  const lines = [
    // Outer large arc (top)
    `M ${cx + halfW} ${cy} A 90 80 0 0 0 ${cx - halfW} ${cy}`,
    // Medium arc (top)
    `M ${cx + halfW} ${cy} A 60 55 0 0 0 ${cx - halfW} ${cy}`,
    // Small arc (top)
    `M ${cx + halfW} ${cy} A 34 28 0 0 0 ${cx - halfW} ${cy}`,
    // Outer large arc (bottom)
    `M ${cx + halfW} ${cy} A 90 80 0 0 1 ${cx - halfW} ${cy}`,
    // Medium arc (bottom)
    `M ${cx + halfW} ${cy} A 60 55 0 0 1 ${cx - halfW} ${cy}`,
    // Small arc (bottom)
    `M ${cx + halfW} ${cy} A 34 28 0 0 1 ${cx - halfW} ${cy}`,
  ];

  return (
    <g data-testid="bar-field">
      {/* Field lines */}
      {lines.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="#1976d2"
          strokeWidth={1.8}
          strokeDasharray="6,4"
          markerEnd="url(#arrow)"
          opacity={0.7}
        />
      ))}
      {/* N pole (right half, red) */}
      <rect x={cx} y={cy - magH / 2} width={halfW} height={magH} rx={4} fill="#ef5350" />
      <text x={cx + halfW / 2} y={cy + 5} textAnchor="middle" fontSize={16} fill="white" fontWeight="bold">N</text>
      {/* S pole (left half, blue) */}
      <rect x={cx - halfW} y={cy - magH / 2} width={halfW} height={magH} rx={4} fill="#42a5f5" />
      <text x={cx - halfW / 2} y={cy + 5} textAnchor="middle" fontSize={16} fill="white" fontWeight="bold">S</text>
      {/* Labels */}
      <text x={cx + halfW + 8} y={cy + 4} fontSize={12} fill="#c62828">从N出</text>
      <text x={cx - halfW - 44} y={cy + 4} fontSize={12} fill="#1565c0">入S</text>
    </g>
  );
}

// ---- Current wire (concentric circles) ----
function CurrentWireField() {
  const cx = W / 2;
  const cy = H / 2;
  const radii = [30, 55, 80, 105];

  return (
    <g data-testid="wire-field">
      {/* Wire (vertical line) */}
      <line x1={cx} y1={20} x2={cx} y2={H - 20} stroke="#333" strokeWidth={4} strokeLinecap="round" />
      {/* Current direction arrow */}
      <polygon points={`${cx},${30} ${cx - 7},${50} ${cx + 7},${50}`} fill="#f57f17" />
      <text x={cx + 10} y={26} fontSize={12} fill="#f57f17">I ↑</text>
      {/* Concentric field circles */}
      {radii.map((r, i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#1976d2"
          strokeWidth={1.8}
          strokeDasharray="6,4"
          opacity={0.7}
        />
      ))}
      {/* Arrow indicators on circles (right-hand rule: counterclockwise when current goes up) */}
      {radii.map((r, i) => (
        <polygon
          key={`arrow-${i}`}
          points={`${cx + r},${cy - 8} ${cx + r + 8},${cy} ${cx + r},${cy + 8}`}
          fill="#1976d2"
          opacity={0.7}
          transform={`rotate(90, ${cx + r}, ${cy})`}
        />
      ))}
      <text x={cx - radii[3]! - 20} y={cy} fontSize={11} fill="#1565c0">磁场线</text>
      <text x={cx - radii[3]! - 24} y={cy + 14} fontSize={11} fill="#1565c0">环绕导线</text>
    </g>
  );
}

// ---- Solenoid field ----
function SolenoidField() {
  const cx = W / 2;
  const cy = H / 2;
  const solenoidW = 160;
  const solenoidH = 30;

  // External field lines (like bar magnet)
  const halfW = solenoidW / 2;
  const externalLines = [
    `M ${cx + halfW} ${cy} A 80 70 0 0 0 ${cx - halfW} ${cy}`,
    `M ${cx + halfW} ${cy} A 80 70 0 0 1 ${cx - halfW} ${cy}`,
    `M ${cx + halfW} ${cy} A 50 40 0 0 0 ${cx - halfW} ${cy}`,
    `M ${cx + halfW} ${cy} A 50 40 0 0 1 ${cx - halfW} ${cy}`,
  ];

  // Solenoid coil loops (simplified as ellipses)
  const loopCount = 6;
  const loopSpacing = solenoidW / (loopCount + 1);

  return (
    <g data-testid="solenoid-field">
      {/* External field lines */}
      {externalLines.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="#1976d2"
          strokeWidth={1.8}
          strokeDasharray="6,4"
          opacity={0.7}
        />
      ))}

      {/* Internal field (straight arrows inside coil) */}
      {[cy - 8, cy, cy + 8].map((y, i) => (
        <line
          key={`int-${i}`}
          x1={cx - halfW + 10}
          y1={y}
          x2={cx + halfW - 10}
          y2={y}
          stroke="#1976d2"
          strokeWidth={1.5}
          markerEnd="url(#arrow)"
          opacity={0.5}
        />
      ))}

      {/* Solenoid coil body */}
      <rect
        x={cx - halfW}
        y={cy - solenoidH / 2}
        width={solenoidW}
        height={solenoidH}
        rx={4}
        fill="#fff8e1"
        stroke="#f9a825"
        strokeWidth={2}
      />
      {/* Coil loops */}
      {Array.from({ length: loopCount }, (_, i) => {
        const lx = cx - halfW + loopSpacing * (i + 1);
        return (
          <ellipse
            key={i}
            cx={lx}
            cy={cy}
            rx={4}
            ry={solenoidH / 2}
            fill="none"
            stroke="#f9a825"
            strokeWidth={2}
          />
        );
      })}
      {/* N/S labels */}
      <text x={cx + halfW + 6} y={cy + 5} fontSize={14} fill="#c62828" fontWeight="bold">N</text>
      <text x={cx - halfW - 20} y={cy + 5} fontSize={14} fill="#1565c0" fontWeight="bold">S</text>
    </g>
  );
}

const MODE_LABELS: Record<Mode, string> = {
  bar: '条形磁铁',
  currentWire: '通电直导线',
  solenoid: '通电螺线管',
};

export const MagneticField: FC<Props> = ({ mode: initialMode }) => {
  const [mode, setMode] = useState<Mode>(initialMode);

  return (
    <div
      data-testid="magnetic-field"
      style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, background: '#fafafa' }}
    >
      {/* Mode buttons */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {(Object.keys(MODE_LABELS) as Mode[]).map(m => (
          <button
            key={m}
            data-testid={`mode-${m}`}
            onClick={() => setMode(m)}
            style={{
              padding: '6px 14px',
              borderRadius: 8,
              border: `2px solid ${mode === m ? '#1976d2' : '#bbb'}`,
              background: mode === m ? '#e3f2fd' : '#fff',
              cursor: 'pointer',
              fontWeight: mode === m ? 'bold' : 'normal',
              color: mode === m ? '#1565c0' : '#555',
            }}
          >
            {MODE_LABELS[m]}
          </button>
        ))}
      </div>

      <svg
        data-testid="field-svg"
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        style={{ maxWidth: W, display: 'block', background: '#fdfcf4', borderRadius: 6 }}
      >
        <defs>
          <marker id="arrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
            <path d="M0,0 L0,6 L6,3 z" fill="#1976d2" />
          </marker>
        </defs>
        {mode === 'bar' && <BarMagnetField />}
        {mode === 'currentWire' && <CurrentWireField />}
        {mode === 'solenoid' && <SolenoidField />}
      </svg>

      <div
        data-testid="mode-label"
        style={{ textAlign: 'center', marginTop: 8, fontWeight: 'bold', color: '#1565c0', fontSize: 14 }}
      >
        {MODE_LABELS[mode]} 的磁场线分布
      </div>
    </div>
  );
};
