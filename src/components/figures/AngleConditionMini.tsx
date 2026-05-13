import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'angleConditionMini' }>, 'type'>;

function AngleArc({ angle, color }: { angle: number; color: string }) {
  const R = 28;
  const rad = (angle * Math.PI) / 180;
  // Arc from 0° to angle
  const x2 = R * Math.cos(rad);
  const y2 = -R * Math.sin(rad);
  const large = angle > 180 ? 1 : 0;
  return (
    <svg viewBox="-36 -36 72 72" width="56" height="56" style={{ display: 'block' }}>
      {/* Rays */}
      <line x1="0" y1="0" x2={R} y2={0} stroke={color} strokeWidth="2" />
      <line x1="0" y1="0" x2={x2} y2={y2} stroke={color} strokeWidth="2" />
      {/* Arc */}
      <path
        d={`M ${R * 0.6} 0 A ${R * 0.6} ${R * 0.6} 0 ${large} 0 ${x2 * 0.6} ${y2 * 0.6}`}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
      />
      {/* Angle label */}
      <text
        x={x2 * 0.35}
        y={y2 * 0.35 + 4}
        textAnchor="middle"
        fontSize="10"
        fill={color}
      >
        {angle}°
      </text>
    </svg>
  );
}

export function AngleConditionMini({ pairs }: Props) {
  const COLORS = ['#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#e53935'];
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 12,
        padding: '8px 0',
      }}
      data-testid="angle-condition-mini"
    >
      {pairs.map((pair, i) => {
        const color = COLORS[i % COLORS.length];
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              background: '#f5f5f5',
              borderRadius: 8,
              padding: '6px 10px',
              border: `1px solid ${color}40`,
            }}
            data-testid={`angle-pair-${i}`}
          >
            <AngleArc angle={pair.angle1} color={color} />
            <span style={{ color: '#555', fontSize: 12 }}>+</span>
            <AngleArc angle={pair.angle2} color={color} />
            <span
              style={{
                marginLeft: 6,
                fontSize: 12,
                color: color,
                fontWeight: 'bold',
                whiteSpace: 'nowrap',
              }}
              data-testid={`angle-label-${i}`}
            >
              {pair.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
