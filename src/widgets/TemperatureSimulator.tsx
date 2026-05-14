import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'temperatureSimulator' }>, 'kind'>;

const THERM_W = 30;
const THERM_H = 160;
const TEMP_MIN = -20;
const TEMP_MAX = 120;

function tempToColor(t: number): string {
  // Blue (-20) → Red (120)
  const ratio = (t - TEMP_MIN) / (TEMP_MAX - TEMP_MIN);
  const r = Math.round(ratio * 220 + 20);
  const b = Math.round((1 - ratio) * 220 + 20);
  return `rgb(${r}, 40, ${b})`;
}

function tempToFillH(t: number): number {
  // Returns the height of mercury column in px
  const ratio = (t - TEMP_MIN) / (TEMP_MAX - TEMP_MIN);
  return ratio * THERM_H;
}

function getState(t: number, melt: number, boil: number): '固态' | '液态' | '气态' {
  if (t < melt) return '固态';
  if (t >= boil) return '气态';
  return '液态';
}

export const TemperatureSimulator: FC<Props> = ({
  substanceName, meltingPoint, boilingPoint, initialTemp,
}) => {
  const [temp, setTemp] = useState(initialTemp);

  const state = getState(temp, meltingPoint, boilingPoint);
  const color = tempToColor(temp);
  const fillH = tempToFillH(temp);

  const stateEmoji: Record<string, string> = { 固态: '🧊', 液态: '💧', 气态: '💨' };

  // Thermometer SVG dimensions
  const svgW = 120;
  const svgH = THERM_H + 60;
  const bulbR = 16;
  const tubeTop = 20;
  const tubeLeft = svgW / 2 - THERM_W / 2;

  return (
    <div data-testid="temperature-simulator" style={{ width: '100%', maxWidth: 360 }}>
      <div style={{ display: 'flex', gap: 24, alignItems: 'center', justifyContent: 'center' }}>
        {/* 温度计 */}
        <svg width={svgW} height={svgH} viewBox={`0 0 ${svgW} ${svgH}`} role="img" aria-label="温度计">
          {/* 管身背景 */}
          <rect
            x={tubeLeft} y={tubeTop}
            width={THERM_W} height={THERM_H}
            rx={THERM_W / 2} ry={THERM_W / 2}
            fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1.5"
          />
          {/* 水银柱 */}
          <rect
            x={tubeLeft + 4}
            y={tubeTop + THERM_H - fillH}
            width={THERM_W - 8}
            height={fillH}
            rx={4} ry={4}
            fill={color}
            style={{ transition: 'all 0.2s ease-out' }}
          />
          {/* 球泡 */}
          <circle
            cx={svgW / 2} cy={tubeTop + THERM_H + bulbR - 4}
            r={bulbR}
            fill={color}
            stroke="#9ca3af" strokeWidth="1.5"
            style={{ transition: 'fill 0.2s ease-out' }}
          />
          {/* 刻度 */}
          {[TEMP_MIN, 0, meltingPoint, boilingPoint, TEMP_MAX].map(mark => {
            const y = tubeTop + THERM_H - tempToFillH(mark);
            return (
              <g key={mark}>
                <line
                  x1={tubeLeft - 4} y1={y}
                  x2={tubeLeft} y2={y}
                  stroke="#6b7280" strokeWidth="1"
                />
                <text x={tubeLeft - 6} y={y + 4} fontSize="9" fill="#6b7280" textAnchor="end">
                  {mark}°
                </text>
              </g>
            );
          })}
          {/* 当前温度标注 */}
          <text x={tubeLeft + THERM_W + 4} y={tubeTop + THERM_H - fillH + 4} fontSize="11" fill={color} fontWeight="bold">
            {temp}°C
          </text>
        </svg>

        {/* 物态图示 */}
        <div style={{ textAlign: 'center', fontSize: 40 }}>
          {stateEmoji[state]}
          <div style={{ fontSize: 13, marginTop: 6, fontWeight: 'bold', color }}>
            {state}
          </div>
        </div>
      </div>

      {/* 说明文字 */}
      <div
        data-testid="state-label"
        style={{ textAlign: 'center', marginTop: 8, fontSize: 13, color: '#374151' }}
      >
        {substanceName} 当前 {temp}°C — 处于 {state}
      </div>

      {/* 温度滑块 */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 10 }}>
        <label htmlFor="temp-slider">温度</label>
        <input
          id="temp-slider"
          aria-label="温度"
          type="range"
          min={TEMP_MIN}
          max={TEMP_MAX}
          value={temp}
          onChange={e => setTemp(Number(e.target.value))}
          style={{ flex: 1 }}
        />
        <span data-testid="temp-value" style={{ minWidth: 50, fontWeight: 'bold', color }}>
          {temp}°C
        </span>
      </div>

      {/* 参考点 */}
      <div style={{ fontSize: 11, color: '#9ca3af', textAlign: 'center', marginTop: 4 }}>
        熔点 {meltingPoint}°C　沸点 {boilingPoint}°C
      </div>
    </div>
  );
};
