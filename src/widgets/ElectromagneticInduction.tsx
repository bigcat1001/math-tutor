import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'electromagneticInduction' }>, 'kind'>;

type AnimState = 'idle' | 'moving' | 'done';

const W = 380;
const H = 240;

// ---- SVG pieces ----

// Coil on the right side
function Coil({ x, y }: { x: number; y: number }) {
  const r = 34;
  return (
    <g data-testid="coil">
      {/* Outer ring */}
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.55} fill="none" stroke="#1976d2" strokeWidth={3} />
      {/* Inner rings to suggest coil depth */}
      <ellipse cx={x} cy={y} rx={r * 0.7} ry={r * 0.38} fill="none" stroke="#1976d2" strokeWidth={2} opacity={0.6} />
      <ellipse cx={x} cy={y} rx={r * 0.45} ry={r * 0.24} fill="none" stroke="#1976d2" strokeWidth={1.5} opacity={0.4} />
      {/* Leads (wires to ammeter) */}
      <line x1={x + r} y1={y} x2={x + r + 30} y2={y} stroke="#333" strokeWidth={2} />
      <line x1={x - r} y1={y} x2={x - r - 30} y2={y} stroke="#333" strokeWidth={2} />
    </g>
  );
}

// Ammeter (circle with needle)
function Ammeter({ x, y, deflection }: { x: number; y: number; deflection: number }) {
  const r = 22;
  const needleAngle = deflection * 60; // max 60 degrees from center
  const rad = ((needleAngle - 90) * Math.PI) / 180;
  const nx = x + Math.cos(rad) * (r - 6);
  const ny = y + Math.sin(rad) * (r - 6);

  return (
    <g data-testid="ammeter">
      <circle cx={x} cy={y} r={r} fill="white" stroke="#555" strokeWidth={2} />
      <text x={x} y={y - 6} textAnchor="middle" fontSize={10} fill="#555">A</text>
      {/* Scale marks */}
      {[-1, 0, 1].map((v, i) => {
        const a = ((v * 60 - 90) * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={x + Math.cos(a) * (r - 4)}
            y1={y + Math.sin(a) * (r - 4)}
            x2={x + Math.cos(a) * (r - 10)}
            y2={y + Math.sin(a) * (r - 10)}
            stroke="#888"
            strokeWidth={1.5}
          />
        );
      })}
      {/* Needle */}
      <line
        x1={x}
        y1={y}
        x2={nx}
        y2={ny}
        stroke="#c62828"
        strokeWidth={2}
        strokeLinecap="round"
        style={{ transition: 'x2 0.3s ease, y2 0.3s ease' }}
      />
      {/* Zero mark */}
      <text x={x} y={y + 14} textAnchor="middle" fontSize={8} fill="#888">0</text>
    </g>
  );
}

// Bar magnet
function Magnet({ x, y }: { x: number; y: number }) {
  const mw = 50;
  const mh = 22;
  return (
    <g data-testid="magnet">
      {/* N pole */}
      <rect x={x} y={y - mh / 2} width={mw / 2} height={mh} rx={3} fill="#ef5350" />
      <text x={x + mw / 4} y={y + 5} textAnchor="middle" fontSize={13} fill="white" fontWeight="bold">N</text>
      {/* S pole */}
      <rect x={x + mw / 2} y={y - mh / 2} width={mw / 2} height={mh} rx={3} fill="#42a5f5" />
      <text x={x + mw * 3 / 4} y={y + 5} textAnchor="middle" fontSize={13} fill="white" fontWeight="bold">S</text>
    </g>
  );
}

export const ElectromagneticInduction: FC<Props> = ({ mode }) => {
  const [animState, setAnimState] = useState<AnimState>('idle');
  const [hasCurrent, setHasCurrent] = useState(false);

  // Ammeter deflection: 0 = idle, ±1 = max deflection
  const deflection = hasCurrent ? 1 : 0;

  // Positions
  const coilX = W * 0.62;
  const coilY = H / 2;

  // Magnet base position (left of coil)
  const magnetBaseX = W * 0.15;
  // When moving: magnet moves toward coil (mode = magnetMoves), else coil moves toward magnet
  const magnetTargetX = coilX - 80;
  const coilTargetX = magnetBaseX + 80;

  const magnetX = mode === 'magnetMoves' && animState === 'done'
    ? magnetTargetX
    : magnetBaseX;
  const displayCoilX = mode === 'coilMoves' && animState === 'done'
    ? coilTargetX
    : coilX;

  const ammeterX = W * 0.85;
  const ammeterY = H / 2;

  function handlePlay() {
    if (animState === 'idle' || animState === 'done') {
      setAnimState('moving');
      setHasCurrent(true);
      setTimeout(() => {
        setAnimState('done');
      }, 1000);
    }
  }

  function handleReset() {
    setAnimState('idle');
    setHasCurrent(false);
  }

  const statusText =
    animState === 'idle'
      ? '静止 → 无电流'
      : animState === 'moving'
        ? `${mode === 'magnetMoves' ? '磁铁' : '线圈'}在动 → 有电流!`
        : `${mode === 'magnetMoves' ? '磁铁' : '线圈'}在动 → 有电流!`;

  const isActive = animState !== 'idle';

  return (
    <div
      data-testid="electromagnetic-induction"
      style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, background: '#fafafa' }}
    >
      {/* Title */}
      <div style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 10 }}>
        电磁感应演示 — {mode === 'magnetMoves' ? '磁铁运动' : '线圈运动'}
      </div>

      {/* SVG scene */}
      <svg
        data-testid="induction-svg"
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        style={{ maxWidth: W, display: 'block', background: '#fdfcf4', borderRadius: 6 }}
      >
        {/* Ammeter wires (top and bottom) */}
        <line
          x1={ammeterX - 22}
          y1={ammeterY}
          x2={displayCoilX + 34}
          y2={coilY}
          stroke="#333"
          strokeWidth={2}
        />

        {/* Magnet with CSS transform animation */}
        <g
          style={{
            transform: `translateX(${mode === 'magnetMoves' && isActive ? magnetTargetX - magnetBaseX : 0}px)`,
            transition: animState === 'moving' ? 'transform 1s ease-in-out' : 'none',
          }}
        >
          <Magnet x={magnetBaseX} y={H / 2} />
        </g>

        {/* Coil with CSS transform animation */}
        <g
          style={{
            transform: `translateX(${mode === 'coilMoves' && isActive ? coilTargetX - coilX : 0}px)`,
            transition: animState === 'moving' ? 'transform 1s ease-in-out' : 'none',
          }}
        >
          <Coil x={coilX} y={coilY} />
        </g>

        {/* Ammeter */}
        <Ammeter x={ammeterX} y={ammeterY} deflection={deflection} />

        {/* Motion arrow indicator */}
        {isActive && (
          <g data-testid="motion-arrow">
            <line
              x1={mode === 'magnetMoves' ? magnetBaseX + 60 : coilX - 40}
              y1={H / 2 - 40}
              x2={mode === 'magnetMoves' ? magnetBaseX + 90 : coilX - 70}
              y2={H / 2 - 40}
              stroke="#f57f17"
              strokeWidth={2.5}
              markerEnd="url(#motionArrow)"
            />
          </g>
        )}

        <defs>
          <marker id="motionArrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
            <path d="M0,0 L0,6 L6,3 z" fill="#f57f17" />
          </marker>
        </defs>
      </svg>

      {/* Status text */}
      <div
        data-testid="status-text"
        style={{
          textAlign: 'center',
          margin: '10px 0 8px',
          fontWeight: 'bold',
          fontSize: 16,
          color: isActive ? '#c62828' : '#757575',
        }}
      >
        {statusText}
      </div>

      {/* Control buttons */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button
          data-testid="play-btn"
          onClick={handlePlay}
          disabled={animState === 'moving'}
          style={{
            padding: '7px 20px',
            borderRadius: 8,
            border: '2px solid #1976d2',
            background: animState === 'moving' ? '#e0e0e0' : '#e3f2fd',
            cursor: animState === 'moving' ? 'default' : 'pointer',
            fontWeight: 'bold',
            fontSize: 16,
          }}
        >
          ▶ 开始运动
        </button>
        <button
          data-testid="reset-btn"
          onClick={handleReset}
          style={{
            padding: '7px 20px',
            borderRadius: 8,
            border: '2px solid #bbb',
            background: '#f5f5f5',
            cursor: 'pointer',
          }}
        >
          ↺ 复位
        </button>
      </div>
    </div>
  );
};
