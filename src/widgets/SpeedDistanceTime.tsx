import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'speedDistanceTime' }>, 'kind'>;

export function SpeedDistanceTime({ initialSpeed, initialTime, mode }: Props) {
  const [speed, setSpeed] = useState(initialSpeed);
  const [time, setTime] = useState(initialTime);
  const [distance, setDistance] = useState(initialSpeed * initialTime);

  const handleSpeedChange = (v: number) => {
    setSpeed(v);
    if (mode === 'computeDistance') setDistance(parseFloat((v * time).toFixed(2)));
  };
  const handleTimeChange = (v: number) => {
    setTime(v);
    if (mode === 'computeDistance') setDistance(parseFloat((speed * v).toFixed(2)));
    if (mode === 'computeSpeed') {
      // speed = distance / time
    }
  };
  const handleDistanceChange = (v: number) => {
    setDistance(v);
    if (mode === 'computeSpeed') {
      // computed via display
    }
    if (mode === 'computeTime') {
      // computed via display
    }
  };

  const computedSpeed = time > 0 ? parseFloat((distance / time).toFixed(2)) : 0;
  const computedDistance = parseFloat((speed * time).toFixed(2));
  const computedTime = speed > 0 ? parseFloat((distance / speed).toFixed(2)) : 0;

  const formulaMap = {
    computeSpeed: 'v = s ÷ t',
    computeDistance: 's = v × t',
    computeTime: 't = s ÷ v',
  };

  return (
    <div
      data-testid="speed-distance-time"
      className="widget"
      style={{ padding: '16px 14px', maxWidth: 400 }}
    >
      <div
        data-testid="formula-display"
        style={{
          textAlign: 'center',
          fontSize: 18,
          fontWeight: 700,
          color: 'var(--accent, #1565c0)',
          marginBottom: 14,
          background: '#e3f2fd',
          borderRadius: 8,
          padding: '6px 12px',
        }}
      >
        {formulaMap[mode]}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <span style={{ fontSize: 22 }}>🚗</span>
        <svg viewBox="0 0 200 20" width="160" height="16" aria-hidden="true">
          <line x1="0" y1="10" x2="200" y2="10" stroke="#90a4ae" strokeWidth="3" strokeDasharray="8 4" />
          <polygon points="196,5 200,10 196,15" fill="#90a4ae" />
        </svg>
        <span style={{ fontSize: 13, color: '#546e7a' }}>路程</span>
      </div>

      {mode !== 'computeSpeed' ? (
        <SliderRow
          label="速度 v (m/s)"
          value={speed}
          min={1}
          max={100}
          onChange={handleSpeedChange}
          testId="slider-speed"
        />
      ) : (
        <ResultRow label="速度 v (m/s)" value={computedSpeed} unit="m/s" testId="result-speed" />
      )}

      {mode !== 'computeDistance' ? (
        <SliderRow
          label="路程 s (m)"
          value={distance}
          min={10}
          max={1000}
          step={10}
          onChange={handleDistanceChange}
          testId="slider-distance"
        />
      ) : (
        <ResultRow label="路程 s (m)" value={computedDistance} unit="m" testId="result-distance" />
      )}

      {mode !== 'computeTime' ? (
        <SliderRow
          label="时间 t (s)"
          value={time}
          min={1}
          max={100}
          onChange={handleTimeChange}
          testId="slider-time"
        />
      ) : (
        <ResultRow label="时间 t (s)" value={computedTime} unit="s" testId="result-time" />
      )}
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  testId,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  testId: string;
}) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 2 }}>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <input
        data-testid={testId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%' }}
      />
    </div>
  );
}

function ResultRow({ label, value, unit, testId }: { label: string; value: number; unit: string; testId: string }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#e8f5e9',
        borderRadius: 8,
        padding: '8px 12px',
        marginBottom: 10,
        fontSize: 15,
      }}
    >
      <span>{label}</span>
      <strong data-testid={testId} style={{ color: '#2e7d32', fontSize: 18 }}>
        {value} {unit}
      </strong>
    </div>
  );
}
