import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'pressureColumn' }>, 'kind'>;

const G = 9.8; // m/s²

// pressure in Pa: P = ρgh
// density in g/cm³ → kg/m³: × 1000
// depth in cm → m: ÷ 100
function calcPressure(depthCm: number, densityGcm3: number): number {
  const h = depthCm / 100;
  const rho = densityGcm3 * 1000;
  return rho * G * h;
}

export function PressureColumn({ maxDepth, liquidDensity }: Props) {
  const [depth, setDepth] = useState(Math.round(maxDepth / 2));

  const pressure = calcPressure(depth, liquidDensity);
  const pressureDisplay = pressure.toFixed(1);

  // SVG layout
  const columnX = 150, columnW = 80;
  const columnTop = 20, columnBot = 220;
  const columnH = columnBot - columnTop;

  // Depth indicator position
  const depthFrac = maxDepth > 0 ? depth / maxDepth : 0;
  const indicatorY = columnTop + depthFrac * columnH;

  // U-gauge height (shows relative pressure)
  const maxPressure = calcPressure(maxDepth, liquidDensity);
  const gaugeHFrac = maxPressure > 0 ? pressure / maxPressure : 0;
  const gaugeMaxH = 40;
  const gaugeH = gaugeHFrac * gaugeMaxH;

  return (
    <div data-testid="pressure-column" className="widget" style={{ padding: '14px 12px', maxWidth: 420 }}>
      <div
        data-testid="formula-display"
        style={{
          textAlign: 'center',
          fontSize: 15,
          fontWeight: 700,
          color: 'var(--accent, #1565c0)',
          marginBottom: 10,
          background: '#e3f2fd',
          borderRadius: 8,
          padding: '6px 12px',
        }}
      >
        P = ρgh
      </div>

      <svg
        viewBox="0 0 380 250"
        style={{ width: '100%', maxWidth: 380, display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="液体压强图"
      >
        {/* Liquid column */}
        <rect x={columnX} y={columnTop} width={columnW} height={columnH}
          rx="4" fill="#90caf9" opacity="0.35" />
        <rect x={columnX} y={columnTop} width={columnW} height={columnH}
          rx="4" fill="none" stroke="#1e88e5" strokeWidth="2.5" />

        {/* Surface label */}
        <text x={columnX + columnW / 2} y={columnTop - 5} fontSize="10"
          textAnchor="middle" fill="#1e88e5">液面</text>

        {/* Depth ruler on right side */}
        {[0, 0.25, 0.5, 0.75, 1].map(frac => {
          const y = columnTop + frac * columnH;
          const d = Math.round(frac * maxDepth);
          return (
            <g key={frac}>
              <line x1={columnX + columnW} y1={y} x2={columnX + columnW + 8} y2={y}
                stroke="#888" strokeWidth="1" />
              <text x={columnX + columnW + 11} y={y + 1} fontSize="9"
                dominantBaseline="middle" fill="#888">{d}cm</text>
            </g>
          );
        })}

        {/* Depth indicator line */}
        <line x1={columnX - 10} y1={indicatorY} x2={columnX + columnW} y2={indicatorY}
          stroke="#e53935" strokeWidth="2" strokeDasharray="5 3" />
        <text x={columnX - 14} y={indicatorY + 1} fontSize="10"
          textAnchor="end" dominantBaseline="middle" fill="#e53935">深度</text>

        {/* U-gauge (pressure gauge) on left */}
        <g transform={`translate(60, ${indicatorY - 10})`}>
          {/* U-tube */}
          <path d="M -30 -20 L -30 30 Q -30 40 -20 40 L 20 40 Q 30 40 30 30 L 30 -20"
            fill="none" stroke="#78909c" strokeWidth="2.5" />
          {/* Liquid in U-tube (height proportional to pressure) */}
          <rect x={-29} y={30 - gaugeH} width="14" height={gaugeH + 10}
            fill="#42a5f5" opacity="0.7" />
          <text x="0" y="-26" fontSize="10" textAnchor="middle" fill="#546e7a">压强计</text>
        </g>

        {/* Arrow from gauge to column */}
        <line x1={columnX - 2} y1={indicatorY} x2="94" y2={indicatorY}
          stroke="#e53935" strokeWidth="1.5" />

        {/* Water density label */}
        <text x={columnX + columnW / 2} y={columnBot + 16} fontSize="10"
          textAnchor="middle" fill="#555">ρ = {liquidDensity} g/cm³</text>
      </svg>

      {/* Depth slider */}
      <div style={{ marginTop: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 2 }}>
          <span>深度 h</span>
          <strong>{depth} cm</strong>
        </div>
        <input
          data-testid="slider-depth"
          type="range"
          min={0}
          max={maxDepth}
          value={depth}
          onChange={e => setDepth(Number(e.target.value))}
          style={{ width: '100%' }}
        />
      </div>

      {/* Result */}
      <div
        data-testid="pressure-display"
        style={{
          textAlign: 'center',
          marginTop: 10,
          fontSize: 15,
          fontWeight: 600,
          color: '#1565c0',
          background: '#e3f2fd',
          borderRadius: 8,
          padding: '8px 12px',
        }}
      >
        深度 {depth} cm，压强 <strong>{pressureDisplay} Pa</strong>
      </div>
    </div>
  );
}
