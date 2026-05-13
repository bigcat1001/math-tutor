import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'circleAnimator' }>, 'kind'>;

type Phase = 'init' | 'rearranged';

export function CircleAnimator({ radius, slices = 24, showRearrange: _showRearrange }: Props) {
  const [phase, setPhase] = useState<Phase>('init');

  const W = 320;
  const H = 260;
  const cx = W / 2;
  const cy = 110;
  const r = Math.min(radius, 90);

  // Build slice wedge paths
  const wedgeAngle = (2 * Math.PI) / slices;

  function wedgePath(index: number): string {
    const startA = index * wedgeAngle - Math.PI / 2;
    const endA = startA + wedgeAngle;
    const x1 = cx + r * Math.cos(startA);
    const y1 = cy + r * Math.sin(startA);
    const x2 = cx + r * Math.cos(endA);
    const y2 = cy + r * Math.sin(endA);
    const largeArc = wedgeAngle > Math.PI ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  }

  // Rearranged position: alternate top/bottom wedges laid side by side
  // Total width of all wedges ≈ πr (half circumference), height ≈ r
  const rectStartX = cx - Math.PI * r / 2;
  const rectBaseY = cy + 30; // base line of the "rectangle"
  const sliceW = (Math.PI * r) / (slices / 2); // width each slice takes in the row

  function getSliceTransform(index: number): string {
    if (phase === 'init') return '';
    const isEven = index % 2 === 0;
    // Original center of wedge
    const midA = (index + 0.5) * wedgeAngle - Math.PI / 2;
    const origCX = cx + (r * 2 / 3) * Math.cos(midA);
    const origCY = cy + (r * 2 / 3) * Math.sin(midA);

    // Target position: row of slices
    const col = Math.floor(index / 2);
    const targetX = rectStartX + col * sliceW + sliceW / 2;
    const targetY = isEven ? rectBaseY : rectBaseY + r * 0.3;

    // Rotation to stand upright alternately
    const rotation = isEven ? -midA * (180 / Math.PI) - 90 : -midA * (180 / Math.PI) + 90;

    const tx = targetX - origCX;
    const ty = targetY - origCY;
    return `translate(${tx}px, ${ty}px) rotate(${rotation}deg)`;
  }

  const colors = ['#4a90d9', '#e07b54', '#5cbb6a', '#f0c040', '#9b7fd4'];

  return (
    <div className="widget circle-animator" data-testid="circle-animator">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto', overflow: 'visible' }}
        role="img"
        aria-label="圆面积推导"
      >
        {/* Render slices */}
        {Array.from({ length: slices }, (_, i) => (
          <path
            key={i}
            d={wedgePath(i)}
            fill={colors[i % colors.length]}
            stroke="#fff"
            strokeWidth="0.8"
            fillOpacity="0.85"
            style={{
              transformOrigin: `${cx + (r * 2 / 3) * Math.cos((i + 0.5) * wedgeAngle - Math.PI / 2)}px ${cy + (r * 2 / 3) * Math.sin((i + 0.5) * wedgeAngle - Math.PI / 2)}px`,
              transform: getSliceTransform(i),
              transition: 'transform 0.8s ease-out',
            }}
          />
        ))}

        {/* In init phase, show circle outline */}
        {phase === 'init' && (
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#333" strokeWidth="1.5" strokeDasharray="4,2" />
        )}

        {/* In rearranged phase, show rectangle annotation */}
        {phase === 'rearranged' && (
          <>
            <rect
              x={rectStartX - 4}
              y={rectBaseY - r - 4}
              width={Math.PI * r + 8}
              height={r + 8}
              fill="none"
              stroke="#e07b54"
              strokeWidth="1.5"
              strokeDasharray="5,3"
              rx="4"
            />
            <text x={cx} y={rectBaseY + 28} textAnchor="middle" fontSize="12" fill="#333">
              长 ≈ πr，宽 = r
            </text>
            <text x={cx} y={rectBaseY + 45} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#e07b54">
              面积 = πr × r = πr²
            </text>
          </>
        )}
      </svg>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={() => setPhase('rearranged')} disabled={phase === 'rearranged'}>
          ▶ 切开看
        </button>
        <button onClick={() => setPhase('init')}>⟲</button>
      </div>
    </div>
  );
}
