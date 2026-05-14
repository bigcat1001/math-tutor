import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'circuitBuilder' }>, 'kind'>;

// SVG dimensions
const W = 380;
const H = 260;
const PAD = 40;

// Battery drawing (left side)
function Battery({ x, y }: { x: number; y: number }) {
  return (
    <g data-testid="battery">
      <rect x={x - 14} y={y - 28} width={28} height={56} rx={4} fill="#fffde7" stroke="#f9a825" strokeWidth={2} />
      {/* + terminal */}
      <line x1={x - 6} y1={y - 38} x2={x + 6} y2={y - 38} stroke="#c62828" strokeWidth={2.5} />
      <line x1={x} y1={y - 44} x2={x} y2={y - 32} stroke="#c62828" strokeWidth={2.5} />
      {/* - terminal */}
      <line x1={x - 6} y1={y + 38} x2={x + 6} y2={y + 38} stroke="#1565c0" strokeWidth={2.5} />
      <text x={x - 8} y={y - 6} fontSize={13} fill="#c62828" fontWeight="bold">+</text>
      <text x={x - 6} y={y + 14} fontSize={13} fill="#1565c0" fontWeight="bold">−</text>
    </g>
  );
}

// Bulb drawing
function Bulb({ cx, cy, lit }: { cx: number; cy: number; lit: boolean }) {
  const fill = lit ? '#fffde7' : '#e0e0e0';
  const glow = lit ? '#ffd54f' : '#bdbdbd';
  return (
    <g data-testid="bulb">
      <circle cx={cx} cy={cy} r={14} fill={fill} stroke={glow} strokeWidth={2.5} />
      {/* Filament */}
      <path
        d={`M ${cx - 6} ${cy + 4} Q ${cx} ${cy - 6} ${cx + 6} ${cy + 4}`}
        fill="none"
        stroke={lit ? '#f57f17' : '#9e9e9e'}
        strokeWidth={2}
      />
      {lit && (
        <>
          <line x1={cx} y1={cy - 18} x2={cx - 6} y2={cy - 24} stroke="#ffd54f" strokeWidth={1.5} />
          <line x1={cx} y1={cy - 18} x2={cx + 6} y2={cy - 24} stroke="#ffd54f" strokeWidth={1.5} />
          <line x1={cx - 12} y1={cy} x2={cx - 20} y2={cy - 4} stroke="#ffd54f" strokeWidth={1.5} />
        </>
      )}
    </g>
  );
}

// Switch drawing (horizontal)
function Switch({
  x1, y1, x2, y2, closed, onClick,
}: {
  x1: number; y1: number; x2: number; y2: number;
  closed: boolean; onClick: () => void;
}) {
  const mx = (x1 + x2) / 2;
  const openY = y1 - 14;
  return (
    <g
      data-testid="switch"
      onClick={onClick}
      style={{ cursor: 'pointer' }}
    >
      {/* Contact point circles */}
      <circle cx={x1} cy={y1} r={4} fill="#555" />
      <circle cx={x2} cy={y2} r={4} fill="#555" />
      {/* Lever */}
      {closed ? (
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1976d2" strokeWidth={3} strokeLinecap="round" />
      ) : (
        <line x1={x1} y1={y1} x2={mx} y2={openY} stroke="#1976d2" strokeWidth={3} strokeLinecap="round" />
      )}
      {/* Label */}
      <text x={(x1 + x2) / 2} y={y1 + 18} fontSize={11} textAnchor="middle" fill="#666">
        {closed ? '已闭合' : '已断开'}
      </text>
    </g>
  );
}

// ---- Series layout ----
function SeriesCircuit({ bulbCount, closed }: { bulbCount: number; closed: boolean }) {
  // Battery on left, wire top, bulbs along top wire, wire bottom, switch on bottom right
  const batX = PAD + 14;
  const batCY = H / 2;

  // Top and bottom wire y
  const topY = PAD;
  const botY = H - PAD;
  const wireLeft = batX + 14;
  const wireRight = W - PAD;

  // Bulb positions along top wire
  const topWireLen = wireRight - wireLeft;
  const spacing = topWireLen / (bulbCount + 1);
  const bulbXs = Array.from({ length: bulbCount }, (_, i) => wireLeft + spacing * (i + 1));

  // Switch on bottom wire, centred
  const swX1 = wireLeft + topWireLen * 0.4;
  const swX2 = wireLeft + topWireLen * 0.6;
  const swY = botY;

  return (
    <svg data-testid="circuit-svg" viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: W, display: 'block' }}>
      {/* Outer rectangle wires */}
      {/* Left vertical */}
      <line x1={batX} y1={batCY - 28} x2={batX} y2={topY} stroke="#555" strokeWidth={2.5} />
      <line x1={batX} y1={batCY + 28} x2={batX} y2={botY} stroke="#555" strokeWidth={2.5} />
      {/* Top horizontal */}
      <line x1={batX} y1={topY} x2={wireRight} y2={topY} stroke="#555" strokeWidth={2.5} />
      {/* Bottom horizontal (two segments around switch) */}
      <line x1={batX} y1={botY} x2={swX1} y2={botY} stroke="#555" strokeWidth={2.5} />
      <line x1={swX2} y1={botY} x2={wireRight} y2={botY} stroke="#555" strokeWidth={2.5} />
      {/* Right vertical */}
      <line x1={wireRight} y1={topY} x2={wireRight} y2={botY} stroke="#555" strokeWidth={2.5} />

      <Battery x={batX} y={batCY} />
      {bulbXs.map((bx, i) => (
        <Bulb key={i} cx={bx} cy={topY} lit={closed} />
      ))}
      {/* Switch (bottom wire, no onClick - handled by parent) */}
      <Switch x1={swX1} y1={swY} x2={swX2} y2={swY} closed={closed} onClick={() => {}} />
    </svg>
  );
}

// ---- Parallel layout ----
function ParallelCircuit({ bulbCount, closed }: { bulbCount: number; closed: boolean }) {
  const batX = PAD + 14;
  const wireLeft = batX + 14;
  const wireRight = W - PAD;

  const topY = PAD;
  const botY = H - PAD;

  // Branches equally spaced vertically in [topY+30, botY-30]
  const availH = botY - topY - 60;
  const branchYs = Array.from(
    { length: bulbCount },
    (_, i) => topY + 30 + (bulbCount === 1 ? availH / 2 : (availH / (bulbCount - 1)) * i),
  );
  const batCY = H / 2;

  const swX1 = wireRight - 50;
  const swX2 = wireRight + 30;
  const swY = batCY;

  return (
    <svg data-testid="circuit-svg" viewBox={`0 0 ${W + 80} ${H}`} width="100%" style={{ maxWidth: W + 80, display: 'block' }}>
      {/* Battery left vertical bus */}
      <line x1={batX} y1={topY} x2={batX} y2={batCY - 28} stroke="#555" strokeWidth={2.5} />
      <line x1={batX} y1={batCY + 28} x2={batX} y2={botY} stroke="#555" strokeWidth={2.5} />
      {/* Top and bottom horizontal buses */}
      <line x1={batX} y1={topY} x2={wireRight} y2={topY} stroke="#555" strokeWidth={2.5} />
      <line x1={batX} y1={botY} x2={wireRight} y2={botY} stroke="#555" strokeWidth={2.5} />
      {/* Right side bus (two segments around switch) */}
      <line x1={wireRight} y1={topY} x2={wireRight} y2={swY - 20} stroke="#555" strokeWidth={2.5} />
      <line x1={wireRight} y1={swY + 20} x2={wireRight} y2={botY} stroke="#555" strokeWidth={2.5} />
      {/* Switch on right bus */}
      <Switch x1={wireRight} y1={swY - 20} x2={wireRight} y2={swY + 20} closed={closed} onClick={() => {}} />

      <Battery x={batX} y={batCY} />

      {branchYs.map((by, i) => {
        const branchLeft = wireLeft + 10;
        const branchRight = wireRight - 10;
        const bulbX = (branchLeft + branchRight) / 2;
        return (
          <g key={i}>
            {/* Branch horizontal wires */}
            <line x1={batX} y1={by} x2={branchLeft} y2={by} stroke="#555" strokeWidth={1.5} />
            <line x1={branchRight} y1={by} x2={wireRight} y2={by} stroke="#555" strokeWidth={1.5} />
            {/* Vertical connecting lines to top/bottom bus */}
            <line x1={branchLeft} y1={topY} x2={branchLeft} y2={botY} stroke="#aaa" strokeWidth={1} strokeDasharray="3,3" />
            <Bulb cx={bulbX} cy={by} lit={closed} />
          </g>
        );
      })}
    </svg>
  );
}

export const CircuitBuilder: FC<Props> = ({ mode, bulbCount }) => {
  const [closed, setClosed] = useState(false);

  return (
    <div
      data-testid="circuit-builder"
      style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, background: '#fafafa' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontWeight: 'bold', fontSize: 16 }}>
          {mode === 'series' ? '串联电路' : '并联电路'} — {bulbCount} 个灯泡
        </span>
        <button
          data-testid="switch-btn"
          onClick={() => setClosed(v => !v)}
          style={{
            padding: '6px 16px',
            borderRadius: 8,
            border: '2px solid #1976d2',
            background: closed ? '#e3f2fd' : '#fff',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          {closed ? '断开开关' : '闭合开关'}
        </button>
      </div>

      {mode === 'series' ? (
        <SeriesCircuit bulbCount={bulbCount} closed={closed} />
      ) : (
        <ParallelCircuit bulbCount={bulbCount} closed={closed} />
      )}

      <div
        data-testid="status-text"
        style={{
          textAlign: 'center',
          marginTop: 8,
          fontWeight: 'bold',
          color: closed ? '#f57f17' : '#757575',
        }}
      >
        {closed ? '开关闭合 → 灯泡亮!' : '开关断开 → 灯泡不亮'}
      </div>
    </div>
  );
};
