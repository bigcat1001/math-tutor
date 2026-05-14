import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'densityBalance' }>, 'kind'>;

const W = 400;
const H = 220;

export const DensityBalance: FC<Props> = ({ objects, volume }) => {
  const [leftIdx, setLeftIdx] = useState(0);
  const [rightIdx, setRightIdx] = useState(Math.min(1, objects.length - 1));

  const leftObj = objects[leftIdx];
  const rightObj = objects[rightIdx];

  const leftMass = leftObj.density * volume;
  const rightMass = rightObj.density * volume;

  const diff = leftMass - rightMass;
  // Max tilt: ±15 degrees, proportional to mass diff
  const maxDiff = Math.max(...objects.map(o => o.density)) * volume;
  const tiltDeg = maxDiff > 0 ? (diff / maxDiff) * 15 : 0;

  // SVG layout
  const pivotX = W / 2;
  const pivotY = 130;
  const armLen = 130;
  const plateW = 60;
  const plateH = 14;
  const plateOffY = 50;

  // Balance arm endpoints after tilt
  const rad = (tiltDeg * Math.PI) / 180;
  const lArmX = pivotX - armLen * Math.cos(rad);
  const lArmY = pivotY + armLen * Math.sin(rad);
  const rArmX = pivotX + armLen * Math.cos(rad);
  const rArmY = pivotY - armLen * Math.sin(rad);

  // Plate positions (hanging below arm ends)
  const lPlateX = lArmX - plateW / 2;
  const lPlateY = lArmY + plateOffY;
  const rPlateX = rArmX - plateW / 2;
  const rPlateY = rArmY + plateOffY;

  return (
    <div data-testid="density-balance" style={{ width: '100%', maxWidth: W }}>
      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="密度天平"
        style={{ display: 'block' }}
      >
        {/* 支柱 */}
        <line x1={pivotX} y1={pivotY} x2={pivotX} y2={H - 10} stroke="#6b7280" strokeWidth="4" />
        <line x1={pivotX - 30} y1={H - 10} x2={pivotX + 30} y2={H - 10} stroke="#6b7280" strokeWidth="4" />
        {/* 转轴圆 */}
        <circle cx={pivotX} cy={pivotY} r={6} fill="#374151" />

        {/* 天平臂(带旋转动画) */}
        <g style={{ transition: 'transform 0.4s ease-out', transformOrigin: `${pivotX}px ${pivotY}px`, transform: `rotate(${tiltDeg}deg)` }}>
          <line x1={pivotX - armLen} y1={pivotY} x2={pivotX + armLen} y2={pivotY} stroke="#374151" strokeWidth="4" strokeLinecap="round" />
          {/* 左吊线 */}
          <line x1={pivotX - armLen} y1={pivotY} x2={pivotX - armLen} y2={pivotY + plateOffY} stroke="#9ca3af" strokeWidth="1.5" />
          {/* 右吊线 */}
          <line x1={pivotX + armLen} y1={pivotY} x2={pivotX + armLen} y2={pivotY + plateOffY} stroke="#9ca3af" strokeWidth="1.5" />
          {/* 左盘 */}
          <rect x={pivotX - armLen - plateW / 2} y={pivotY + plateOffY} width={plateW} height={plateH} rx={3} fill={leftObj.color} stroke="#9ca3af" strokeWidth="1" />
          {/* 右盘 */}
          <rect x={pivotX + armLen - plateW / 2} y={pivotY + plateOffY} width={plateW} height={plateH} rx={3} fill={rightObj.color} stroke="#9ca3af" strokeWidth="1" />
        </g>

        {/* 左盘标注(固定位置) */}
        <text x={lPlateX + plateW / 2} y={lPlateY + 30} fontSize="11" fill="#374151" textAnchor="middle">
          {leftObj.label}
        </text>
        <text x={lPlateX + plateW / 2} y={lPlateY + 44} fontSize="11" fill="#6b7280" textAnchor="middle" data-testid="left-mass">
          {leftMass.toFixed(1)} g
        </text>

        {/* 右盘标注(固定位置) */}
        <text x={rPlateX + plateW / 2} y={rPlateY + 30} fontSize="11" fill="#374151" textAnchor="middle">
          {rightObj.label}
        </text>
        <text x={rPlateX + plateW / 2} y={rPlateY + 44} fontSize="11" fill="#6b7280" textAnchor="middle" data-testid="right-mass">
          {rightMass.toFixed(1)} g
        </text>

        {/* 公式 */}
        <text x={pivotX} y={20} fontSize="12" fill="#374151" textAnchor="middle">
          ρ × V = m　（体积 V = {volume} cm³）
        </text>
      </svg>

      {/* 选择器 */}
      <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <label htmlFor="left-select">左盘</label>
          <select
            id="left-select"
            aria-label="左盘物体"
            value={leftIdx}
            onChange={e => setLeftIdx(Number(e.target.value))}
          >
            {objects.map((o, i) => (
              <option key={i} value={i}>{o.label} (ρ={o.density})</option>
            ))}
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <label htmlFor="right-select">右盘</label>
          <select
            id="right-select"
            aria-label="右盘物体"
            value={rightIdx}
            onChange={e => setRightIdx(Number(e.target.value))}
          >
            {objects.map((o, i) => (
              <option key={i} value={i}>{o.label} (ρ={o.density})</option>
            ))}
          </select>
        </div>
      </div>

      {/* 比较说明 */}
      <div
        data-testid="balance-result"
        style={{ textAlign: 'center', marginTop: 8, fontSize: 13, fontWeight: 'bold',
          color: diff === 0 ? '#22c55e' : diff > 0 ? '#ef4444' : '#3b82f6' }}
      >
        {diff === 0
          ? '两侧质量相等，天平平衡'
          : diff > 0
            ? `左盘 (${leftMass.toFixed(1)} g) 更重`
            : `右盘 (${rightMass.toFixed(1)} g) 更重`}
      </div>
    </div>
  );
};
