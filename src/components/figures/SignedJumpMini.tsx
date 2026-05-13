import type { FC } from 'react';

type Props = {
  min: number; max: number;
  start: number;
  delta: number;
  label?: string;
};

const formatNum = (n: number) => n < 0 ? `−${Math.abs(n)}` : String(n);

export const SignedJumpMini: FC<Props> = ({ min, max, start, delta, label }) => {
  const W = 280;
  const H = 80;
  const PAD = 16;
  const xOf = (v: number) => PAD + ((v - min) / (max - min)) * (W - 2 * PAD);
  const end = start + delta;

  return (
    <div data-testid="signed-jump-mini" style={{ margin: '8px auto', maxWidth: W }}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img">
        <line x1={PAD} y1={H/2 + 10} x2={W-PAD} y2={H/2 + 10} stroke="#333" />
        {Array.from({ length: max - min + 1 }).map((_, i) => {
          const v = min + i;
          return (
            <g key={v}>
              <line x1={xOf(v)} y1={H/2 + 6} x2={xOf(v)} y2={H/2 + 14} stroke="#666" />
              <text x={xOf(v)} y={H/2 + 28} textAnchor="middle" fontSize="9" fill="#666">{formatNum(v)}</text>
            </g>
          );
        })}
        <circle cx={xOf(start)} cy={H/2 + 10} r="4" fill="#333" />
        <circle data-testid="result" cx={xOf(end)} cy={H/2 + 10} r="5" fill="#0a8">
          <title>{formatNum(end)}</title>
        </circle>
        <path
          d={`M ${xOf(start)} ${H/2 + 4} Q ${(xOf(start) + xOf(end))/2} ${H/2 - 20} ${xOf(end)} ${H/2 + 4}`}
          fill="none"
          stroke={delta >= 0 ? '#0a8' : '#e55'}
          strokeWidth="2"
          strokeDasharray="3"
        >
          <animate attributeName="stroke-dashoffset" from="20" to="0" dur="0.8s" repeatCount="indefinite" />
        </path>
        {label && (
          <text x={(xOf(start) + xOf(end))/2} y={H/2 - 24} textAnchor="middle" fontSize="11" fill={delta >= 0 ? '#0a8' : '#e55'} fontWeight="bold">
            {label}
          </text>
        )}
      </svg>
    </div>
  );
};
