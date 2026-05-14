import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'waveAnimator' }>, 'kind'>;

const W = 400;
const H = 160;
const MARGIN = 20;

const COLORS: Record<Props['waveType'], string> = {
  sound: '#8b5cf6',
  light: '#f59e0b',
  water: '#3b82f6',
};

const LABELS: Record<Props['waveType'], string> = {
  sound: '声波',
  light: '光波',
  water: '水波',
};

function buildWavePath(frequency: number, amplitude: number): string {
  const usableW = W - MARGIN * 2;
  const cy = H / 2;
  const cycles = Math.max(0.5, frequency);
  const points: string[] = [];
  const steps = 200;
  for (let i = 0; i <= steps; i++) {
    const x = MARGIN + (i / steps) * usableW;
    const y = cy - amplitude * Math.sin((i / steps) * cycles * 2 * Math.PI);
    if (i === 0) points.push(`M ${x.toFixed(1)} ${y.toFixed(1)}`);
    else points.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join(' ');
}

export const WaveAnimator: FC<Props> = ({ initialFrequency, initialAmplitude, waveType }) => {
  const [freq, setFreq] = useState(initialFrequency);
  const [amp, setAmp] = useState(initialAmplitude);

  const color = COLORS[waveType];
  const label = LABELS[waveType];
  const wavePath = buildWavePath(freq, amp);

  return (
    <div data-testid="wave-animator" style={{ width: '100%', maxWidth: W }}>
      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${label}动画`}
        style={{ display: 'block' }}
      >
        {/* 基准线 */}
        <line
          x1={MARGIN} y1={H / 2}
          x2={W - MARGIN} y2={H / 2}
          stroke="#ccc" strokeWidth="1" strokeDasharray="4 3"
        />
        {/* 波形 */}
        <path
          data-testid="wave-path"
          d={wavePath}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          style={{ transition: 'all 0.15s ease-out' }}
        />
        {/* 标签 */}
        <text x={MARGIN} y={16} fontSize="12" fill={color} fontWeight="bold">{label}</text>
      </svg>

      {/* 频率滑块 */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8 }}>
        <label htmlFor="wave-freq-slider" style={{ minWidth: 30 }}>频率</label>
        <input
          id="wave-freq-slider"
          aria-label="频率"
          type="range"
          min={0.5}
          max={6}
          step={0.5}
          value={freq}
          onChange={e => setFreq(Number(e.target.value))}
          style={{ flex: 1 }}
        />
        <span data-testid="freq-value" style={{ minWidth: 60, fontSize: 13 }}>
          f = {freq} Hz
        </span>
      </div>

      {/* 振幅滑块 */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 4 }}>
        <label htmlFor="wave-amp-slider" style={{ minWidth: 30 }}>振幅</label>
        <input
          id="wave-amp-slider"
          aria-label="振幅"
          type="range"
          min={5}
          max={60}
          step={5}
          value={amp}
          onChange={e => setAmp(Number(e.target.value))}
          style={{ flex: 1 }}
        />
        <span data-testid="amp-value" style={{ minWidth: 60, fontSize: 13 }}>
          A = {amp} px
        </span>
      </div>
    </div>
  );
};
