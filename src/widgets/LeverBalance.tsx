import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'leverBalance' }>, 'kind'>;

export function LeverBalance({
  pivotPosition: _pivotPosition,
  initialLeftMass,
  initialLeftArm,
  initialRightMass,
  initialRightArm,
}: Props) {
  const [leftMass, setLeftMass] = useState(initialLeftMass);
  const [leftArm, setLeftArm] = useState(initialLeftArm);
  const [rightMass, setRightMass] = useState(initialRightMass);
  const [rightArm, setRightArm] = useState(initialRightArm);

  const momentLeft = leftMass * leftArm;
  const momentRight = rightMass * rightArm;
  const diff = momentLeft - momentRight;

  const balanced = Math.abs(diff) < 0.001;
  const tiltAngle = balanced ? 0 : Math.min(Math.max((diff / 500) * 20, -20), 20);

  const statusText = balanced ? '⚖️ 平衡 ✓' : diff > 0 ? '↙ 左边沉' : '↗ 右边沉';
  const statusColor = balanced ? '#43a047' : '#e53935';

  // SVG dims
  const PX = 200, PY = 130;
  const leverHalf = 160;
  const rad = (tiltAngle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const lx = PX - leverHalf * cos;
  const ly = PY - leverHalf * sin;
  const rx = PX + leverHalf * cos;
  const ry = PY + leverHalf * sin;

  // Weight positions
  const lArmFrac = leftArm / 50;
  const rArmFrac = rightArm / 50;
  const lwx = PX - lArmFrac * leverHalf * cos;
  const lwy = PY - lArmFrac * leverHalf * sin;
  const rwx = PX + rArmFrac * leverHalf * cos;
  const rwy = PY + rArmFrac * leverHalf * sin;

  const weightSize = (mass: number) => 20 + Math.min(mass / 200, 1) * 20;

  return (
    <div data-testid="lever-balance" className="widget" style={{ padding: '14px 12px', maxWidth: 440 }}>
      <svg
        viewBox="0 0 400 260"
        style={{ width: '100%', maxWidth: 400, display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="杠杆平衡图"
      >
        {/* Pivot */}
        <polygon points={`${PX - 18},${PY + 30} ${PX + 18},${PY + 30} ${PX},${PY + 5}`}
          fill="#78909c" />
        <rect x={PX - 30} y={PY + 30} width="60" height="8" rx="3" fill="#546e7a" />

        {/* Lever beam */}
        <line x1={lx} y1={ly} x2={rx} y2={ry}
          stroke="#5d4037" strokeWidth="7" strokeLinecap="round" />

        {/* Pivot dot */}
        <circle cx={PX} cy={PY} r="6" fill="#37474f" />

        {/* Left weight */}
        {leftMass > 0 && (
          <>
            <line x1={lwx} y1={lwy} x2={lwx} y2={lwy + 20} stroke="#888" strokeWidth="2" />
            <rect
              x={lwx - weightSize(leftMass) / 2}
              y={lwy + 20}
              width={weightSize(leftMass)}
              height={weightSize(leftMass) * 0.7}
              rx="4"
              fill="#ef9a9a"
              stroke="#e53935"
              strokeWidth="1.5"
            />
            <text x={lwx} y={lwy + 20 + weightSize(leftMass) * 0.35 + 1}
              fontSize="11" textAnchor="middle" dominantBaseline="middle"
              fill="#b71c1c" fontWeight="700">{leftMass}g</text>
          </>
        )}

        {/* Right weight */}
        {rightMass > 0 && (
          <>
            <line x1={rwx} y1={rwy} x2={rwx} y2={rwy + 20} stroke="#888" strokeWidth="2" />
            <rect
              x={rwx - weightSize(rightMass) / 2}
              y={rwy + 20}
              width={weightSize(rightMass)}
              height={weightSize(rightMass) * 0.7}
              rx="4"
              fill="#90caf9"
              stroke="#1e88e5"
              strokeWidth="1.5"
            />
            <text x={rwx} y={rwy + 20 + weightSize(rightMass) * 0.35 + 1}
              fontSize="11" textAnchor="middle" dominantBaseline="middle"
              fill="#0d47a1" fontWeight="700">{rightMass}g</text>
          </>
        )}

        {/* Arm labels */}
        <text x={(lx + PX) / 2} y={Math.min(ly, PY) - 10} fontSize="10" textAnchor="middle" fill="#888">
          力臂 {leftArm}cm
        </text>
        <text x={(rx + PX) / 2} y={Math.min(ry, PY) - 10} fontSize="10" textAnchor="middle" fill="#888">
          力臂 {rightArm}cm
        </text>
      </svg>

      {/* Sliders */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', marginTop: 8 }}>
        <SliderRow label={`左质量 (g)`} value={leftMass} min={0} max={500} step={10}
          onChange={setLeftMass} testId="slider-left-mass" />
        <SliderRow label={`右质量 (g)`} value={rightMass} min={0} max={500} step={10}
          onChange={setRightMass} testId="slider-right-mass" />
        <SliderRow label={`左力臂 (cm)`} value={leftArm} min={0} max={50}
          onChange={setLeftArm} testId="slider-left-arm" />
        <SliderRow label={`右力臂 (cm)`} value={rightArm} min={0} max={50}
          onChange={setRightArm} testId="slider-right-arm" />
      </div>

      {/* Moment display */}
      <div style={{ display: 'flex', gap: 8, marginTop: 10, justifyContent: 'center', fontSize: 13 }}>
        <span style={{ color: '#e53935' }}>M左 = {momentLeft}</span>
        <span style={{ color: '#888' }}>vs</span>
        <span style={{ color: '#1e88e5' }}>M右 = {momentRight}</span>
      </div>

      <div
        data-testid="balance-status"
        style={{
          textAlign: 'center',
          marginTop: 8,
          fontSize: 16,
          fontWeight: 700,
          color: statusColor,
          background: balanced ? '#e8f5e9' : '#ffebee',
          borderRadius: 8,
          padding: '7px 12px',
        }}
      >
        {statusText}
      </div>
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
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 1 }}>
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
