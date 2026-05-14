import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'powerCalculator' }>, 'kind'>;

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function round2(v: number) {
  return Math.round(v * 100) / 100;
}

export const PowerCalculator: FC<Props> = ({ initialVoltage, initialCurrent }) => {
  const [voltage, setVoltage] = useState(clamp(initialVoltage, 1, 220));
  const [current, setCurrent] = useState(clamp(initialCurrent, 0.1, 20));

  const power = round2(voltage * current);

  return (
    <div
      data-testid="power-calculator"
      style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, background: '#fafafa' }}
    >
      {/* Formula header */}
      <div style={{ textAlign: 'center', fontSize: 24, fontFamily: 'serif', marginBottom: 18, letterSpacing: 1 }}>
        <span style={{ color: '#7b1fa2' }}>P</span>
        {' = '}
        <span style={{ color: '#c62828' }}>U</span>
        {' × '}
        <span style={{ color: '#1565c0' }}>I</span>
      </div>

      {/* Voltage slider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <label
          htmlFor="voltage-slider"
          style={{ fontWeight: 'bold', color: '#c62828', minWidth: 80, fontSize: 15 }}
        >
          电压 U (V)
        </label>
        <input
          id="voltage-slider"
          aria-label="电压 U"
          type="range"
          min={1}
          max={220}
          step={1}
          value={voltage}
          onChange={e => setVoltage(Number(e.target.value))}
          style={{ flex: 1, accentColor: '#c62828', cursor: 'pointer' }}
        />
        <span
          data-testid="voltage-value"
          style={{
            background: '#ffebee',
            border: '2px solid #c62828',
            borderRadius: 6,
            padding: '4px 12px',
            fontWeight: 'bold',
            color: '#c62828',
            fontSize: 17,
            minWidth: 72,
            textAlign: 'center',
          }}
        >
          {voltage} V
        </span>
      </div>

      {/* Current slider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
        <label
          htmlFor="current-slider"
          style={{ fontWeight: 'bold', color: '#1565c0', minWidth: 80, fontSize: 15 }}
        >
          电流 I (A)
        </label>
        <input
          id="current-slider"
          aria-label="电流 I"
          type="range"
          min={0.1}
          max={20}
          step={0.1}
          value={current}
          onChange={e => setCurrent(Number(e.target.value))}
          style={{ flex: 1, accentColor: '#1565c0', cursor: 'pointer' }}
        />
        <span
          data-testid="current-value"
          style={{
            background: '#e3f2fd',
            border: '2px solid #1565c0',
            borderRadius: 6,
            padding: '4px 12px',
            fontWeight: 'bold',
            color: '#1565c0',
            fontSize: 17,
            minWidth: 72,
            textAlign: 'center',
          }}
        >
          {current.toFixed(1)} A
        </span>
      </div>

      {/* Power result */}
      <div
        data-testid="power-display"
        style={{
          background: 'linear-gradient(135deg, #f3e5f5, #e8eaf6)',
          border: '2.5px solid #7b1fa2',
          borderRadius: 10,
          padding: '14px 20px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 13, color: '#7b1fa2', marginBottom: 4 }}>电功率</div>
        <div style={{ fontSize: 32, fontWeight: 'bold', color: '#4a0080' }}>
          P = {power} W
        </div>
        <div style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
          {voltage} V × {current.toFixed(1)} A = {power} 瓦特
        </div>
      </div>
    </div>
  );
};
