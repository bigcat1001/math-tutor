import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'anglePlay' }>, 'kind'>;

const W = 360;
const H = 220;
const CX = W / 2;
const CY = H - 30;
const R = 140;

const labelFor = (a: number): string | null => {
  if (a === 0) return '零角';
  if (Math.abs(a - 90) <= 2) return '直角';
  if (Math.abs(a - 180) <= 2) return '平角';
  if (a > 0 && a < 90) return '锐角';
  if (a > 90 && a < 180) return '钝角';
  return null;
};

export const AnglePlay: FC<Props> = ({ startAngle, showProtractor = true, milestones }) => {
  const [angle, setAngle] = useState(startAngle);
  const rad = (a: number) => (Math.PI / 180) * a;
  // 固定边水平向右
  const x1 = CX + R;
  const y1 = CY;
  // 可动边按角度旋转(向上为正)
  const x2 = CX + R * Math.cos(rad(-angle));
  const y2 = CY + R * Math.sin(rad(-angle));

  const isMilestone = milestones?.some(m => Math.abs(m - angle) <= 2);

  return (
    <div data-testid="angle-play" style={{ width: '100%', maxWidth: W }}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="角度演示">
        {showProtractor && (
          <>
            <path d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`} fill="#f5f9fa" stroke="#bbb" />
            {[0, 30, 60, 90, 120, 150, 180].map(a => {
              const rx = CX + R * Math.cos(rad(-a));
              const ry = CY + R * Math.sin(rad(-a));
              const tx = CX + (R + 12) * Math.cos(rad(-a));
              const ty = CY + (R + 12) * Math.sin(rad(-a));
              return (
                <g key={a}>
                  <line x1={CX + (R - 6) * Math.cos(rad(-a))} y1={CY + (R - 6) * Math.sin(rad(-a))} x2={rx} y2={ry} stroke="#999" />
                  <text x={tx} y={ty + 4} textAnchor="middle" fontSize="10" fill="#999">{a}</text>
                </g>
              );
            })}
          </>
        )}
        {/* 高亮扇形 */}
        <path
          d={`M ${CX} ${CY} L ${CX + R * 0.7} ${CY} A ${R * 0.7} ${R * 0.7} 0 0 0 ${CX + R * 0.7 * Math.cos(rad(-angle))} ${CY + R * 0.7 * Math.sin(rad(-angle))} Z`}
          fill={isMilestone ? '#0a8' : '#0a8'}
          fillOpacity={isMilestone ? 0.3 : 0.15}
          stroke="#0a8"
          strokeWidth={isMilestone ? 2 : 1}
          style={{ transition: 'all 0.2s ease-out' }}
        />
        {/* 固定边 */}
        <line x1={CX} y1={CY} x2={x1} y2={y1} stroke="#333" strokeWidth="2" />
        {/* 可动边 */}
        <line x1={CX} y1={CY} x2={x2} y2={y2} stroke="#e55" strokeWidth="3" style={{ transition: 'all 0.2s ease-out' }} />
        {/* 中心点 */}
        <circle cx={CX} cy={CY} r={4} fill="#333" />
      </svg>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
        <label htmlFor="angle-slider">角度</label>
        <input
          id="angle-slider"
          aria-label="角度"
          type="range"
          min={0}
          max={180}
          value={angle}
          onChange={e => setAngle(Number(e.target.value))}
          style={{ flex: 1 }}
        />
        <span data-testid="angle-value" style={{ minWidth: 40, fontWeight: 'bold', color: isMilestone ? '#0a8' : '#333' }}>
          {angle}°
        </span>
      </div>
      {labelFor(angle) && (
        <div data-testid="milestone-label" style={{ marginTop: 6, textAlign: 'center', color: isMilestone ? '#0a8' : '#666', fontWeight: isMilestone ? 'bold' : 'normal' }}>
          {labelFor(angle)}
        </div>
      )}
    </div>
  );
};
