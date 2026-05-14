import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'buoyancyTank' }>, 'kind'>;

type BuoyancyState = 'floating' | 'neutral' | 'sinking';

function getState(objDensity: number, liqDensity: number): BuoyancyState {
  const ratio = objDensity / liqDensity;
  if (ratio < 0.98) return 'floating';
  if (ratio <= 1.02) return 'neutral';
  return 'sinking';
}

function getStateLabel(state: BuoyancyState): string {
  switch (state) {
    case 'floating': return '漂浮 🌊';
    case 'neutral': return '悬浮 〰️';
    case 'sinking': return '下沉 ⬇️';
  }
}

function getStateColor(state: BuoyancyState): string {
  switch (state) {
    case 'floating': return '#1e88e5';
    case 'neutral': return '#43a047';
    case 'sinking': return '#e53935';
  }
}

export function BuoyancyTank({ objectDensity: initObjDensity, liquidDensity: initLiqDensity }: Props) {
  const [objDensity, setObjDensity] = useState(initObjDensity);
  const [liqDensity, setLiqDensity] = useState(initLiqDensity);

  const state = getState(objDensity, liqDensity);
  const stateColor = getStateColor(state);

  // Object Y position in SVG (tank: y=40 to y=200, water surface y=60)
  // floating: obj center at surface level, part above, part below
  // neutral: obj center at mid tank
  // sinking: obj at bottom
  const objW = 48, objH = 32;
  const tankTop = 40, tankBot = 200, waterTop = 60;

  let objCY: number;
  if (state === 'floating') {
    // Show partially submerged: submerged fraction = objDensity/liqDensity
    const subFrac = Math.min(objDensity / liqDensity, 1);
    objCY = waterTop + subFrac * objH - objH / 2;
  } else if (state === 'neutral') {
    objCY = (waterTop + tankBot) / 2;
  } else {
    // sinking: sits on bottom
    objCY = tankBot - objH / 2 - 4;
  }

  const objY = objCY - objH / 2;

  return (
    <div data-testid="buoyancy-tank" className="widget" style={{ padding: '14px 12px', maxWidth: 420 }}>
      <svg
        viewBox="0 0 400 240"
        style={{ width: '100%', maxWidth: 400, display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="浮力演示"
      >
        {/* Tank walls */}
        <rect x="100" y={tankTop} width="200" height={tankBot - tankTop}
          rx="4" fill="none" stroke="#78909c" strokeWidth="3" />

        {/* Liquid */}
        <rect x="103" y={waterTop} width="194" height={tankBot - waterTop - 2}
          rx="2" fill="#90caf9" opacity="0.45" />
        {/* Water surface line */}
        <line x1="103" y1={waterTop} x2="297" y2={waterTop}
          stroke="#1e88e5" strokeWidth="1.5" strokeDasharray="4 3" />

        {/* Object */}
        <rect
          x={200 - objW / 2}
          y={objY}
          width={objW}
          height={objH}
          rx="6"
          fill="#fff9c4"
          stroke={stateColor}
          strokeWidth="2.5"
        />
        <text
          x="200"
          y={objY + objH / 2 + 1}
          fontSize="10"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#555"
          fontWeight="600"
        >
          {objDensity} g/cm³
        </text>

        {/* Labels */}
        <text x="310" y={waterTop + 2} fontSize="10" fill="#1e88e5" dominantBaseline="hanging">
          液面
        </text>
        <text x="310" y={tankBot - 4} fontSize="10" fill="#90a4ae">
          底部
        </text>
        <text x="310" y={(waterTop + tankBot) / 2} fontSize="10" fill="#555" dominantBaseline="middle">
          液体 {liqDensity} g/cm³
        </text>

        {/* Arrow indicators */}
        {state === 'floating' && (
          <text x="65" y={objCY + 1} fontSize="16" textAnchor="middle" dominantBaseline="middle">↑</text>
        )}
        {state === 'sinking' && (
          <text x="65" y={objCY + 1} fontSize="16" textAnchor="middle" dominantBaseline="middle">↓</text>
        )}
        {state === 'neutral' && (
          <text x="65" y={objCY + 1} fontSize="16" textAnchor="middle" dominantBaseline="middle">↔</text>
        )}

        {/* Buoyancy force annotation */}
        <text x="200" y={tankTop - 6} fontSize="10" textAnchor="middle" fill="#1e88e5">
          浮力方向 ↑
        </text>
      </svg>

      {/* Sliders */}
      <div style={{ marginTop: 8 }}>
        <SliderRow
          label="物体密度 (g/cm³)"
          value={objDensity}
          min={0.1}
          max={3}
          step={0.1}
          onChange={setObjDensity}
          testId="slider-obj-density"
        />
        <SliderRow
          label="液体密度 (g/cm³)"
          value={liqDensity}
          min={0.5}
          max={3}
          step={0.1}
          onChange={setLiqDensity}
          testId="slider-liq-density"
        />
      </div>

      <div
        data-testid="buoyancy-status"
        style={{
          textAlign: 'center',
          marginTop: 10,
          fontSize: 16,
          fontWeight: 700,
          color: stateColor,
          background: state === 'floating' ? '#e3f2fd' : state === 'neutral' ? '#e8f5e9' : '#ffebee',
          borderRadius: 8,
          padding: '8px 12px',
        }}
      >
        {getStateLabel(state)}
      </div>
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
  testId,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  testId: string;
}) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 2 }}>
        <span>{label}</span>
        <strong>{value.toFixed(1)}</strong>
      </div>
      <input
        data-testid={testId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ width: '100%' }}
      />
    </div>
  );
}
