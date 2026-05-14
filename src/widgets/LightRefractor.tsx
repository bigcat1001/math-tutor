import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'lightRefractor' }>, 'kind'>;

const W = 360;
const H = 280;
const CX = W / 2;
const CY = H / 2;
const RAY_LEN = 110;

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

export const LightRefractor: FC<Props> = ({ mode, initialAngle, mediumLabel }) => {
  const [angle, setAngle] = useState(initialAngle);

  // Incident ray: comes from upper-left toward center
  // angle is measured from the normal (vertical dashed line)
  const incidentAngle = angle; // degrees from normal
  const reflectAngle = angle;
  // Simplified refraction: refractAngle ≈ incidentAngle / 1.5
  const refractAngle = angle / 1.5;

  // Incident: from upper-left → center
  // The ray arrives from above the surface, angle from vertical normal
  const incRad = toRad(incidentAngle);
  const incX = CX - RAY_LEN * Math.sin(incRad);
  const incY = CY - RAY_LEN * Math.cos(incRad);

  // Reflected: from center → upper-right (same angle on other side of normal)
  const refRad = toRad(reflectAngle);
  const refX = CX + RAY_LEN * Math.sin(refRad);
  const refY = CY - RAY_LEN * Math.cos(refRad);

  // Refracted: goes downward into medium, smaller angle from normal
  const refrRad = toRad(refractAngle);
  const refrX = CX + RAY_LEN * Math.sin(refrRad);
  const refrY = CY + RAY_LEN * Math.cos(refrRad);

  return (
    <div data-testid="light-refractor" style={{ width: '100%', maxWidth: W }}>
      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="光的反射折射"
        style={{ display: 'block' }}
      >
        {/* 分界面 */}
        <line x1={0} y1={CY} x2={W} y2={CY} stroke="#888" strokeWidth="2" />

        {/* 上方区域标签 */}
        <text x={10} y={CY - 8} fontSize="11" fill="#555">空气</text>
        {/* 下方区域标签 */}
        <text x={10} y={CY + 20} fontSize="11" fill="#3b82f6">
          {mediumLabel ?? '介质'}
        </text>

        {/* 法线(虚线) */}
        <line
          x1={CX} y1={CY - RAY_LEN - 10}
          x2={CX} y2={CY + RAY_LEN + 10}
          stroke="#aaa" strokeWidth="1.5" strokeDasharray="5 4"
        />

        {/* 入射光线(黄色) */}
        <line
          x1={incX} y1={incY}
          x2={CX} y2={CY}
          stroke="#f59e0b" strokeWidth="2.5"
          markerEnd="url(#arrowYellow)"
        />

        {mode === 'reflect' ? (
          /* 反射光线(橙色) */
          <line
            x1={CX} y1={CY}
            x2={refX} y2={refY}
            stroke="#ef4444" strokeWidth="2.5"
            markerEnd="url(#arrowRed)"
          />
        ) : (
          /* 折射光线(蓝色) */
          <line
            x1={CX} y1={CY}
            x2={refrX} y2={refrY}
            stroke="#3b82f6" strokeWidth="2.5"
            markerEnd="url(#arrowBlue)"
          />
        )}

        {/* 箭头 markers */}
        <defs>
          <marker id="arrowYellow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#f59e0b" />
          </marker>
          <marker id="arrowRed" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#ef4444" />
          </marker>
          <marker id="arrowBlue" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#3b82f6" />
          </marker>
        </defs>

        {/* 入射角标注 */}
        <text x={CX - 35} y={CY - 22} fontSize="11" fill="#f59e0b">
          入射角 {incidentAngle}°
        </text>

        {mode === 'reflect' ? (
          <text x={CX + 8} y={CY - 22} fontSize="11" fill="#ef4444">
            反射角 {reflectAngle}°
          </text>
        ) : (
          <text x={CX + 8} y={CY + 30} fontSize="11" fill="#3b82f6">
            折射角 {refractAngle.toFixed(1)}°
          </text>
        )}
      </svg>

      {/* 模式标签 */}
      <div
        data-testid="mode-label"
        style={{ textAlign: 'center', marginBottom: 6, fontWeight: 'bold', color: mode === 'reflect' ? '#ef4444' : '#3b82f6' }}
      >
        {mode === 'reflect' ? '反射' : '折射'}
      </div>

      {/* 角度滑块 */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <label htmlFor="angle-slider">入射角</label>
        <input
          id="angle-slider"
          aria-label="入射角"
          type="range"
          min={0}
          max={80}
          value={angle}
          onChange={e => setAngle(Number(e.target.value))}
          style={{ flex: 1 }}
        />
        <span data-testid="incident-angle-value" style={{ minWidth: 40, fontWeight: 'bold' }}>
          {angle}°
        </span>
      </div>
    </div>
  );
};
