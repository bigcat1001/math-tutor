import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'probabilityBagMini' }>, 'type'>;

export function ProbabilityBagMini({ title, balls, targetLabel, fraction }: Props) {
  const expanded = balls.flatMap((ball) => Array.from({ length: ball.count }, (_, i) => ({ ...ball, key: `${ball.label}-${i}` })));

  return (
    <div className="figure figure-probability-bag-mini" data-testid="figure-probabilityBagMini">
      <svg viewBox="0 0 420 220" role="img" aria-label={`${title}: ${targetLabel} 的可能性是 ${fraction}`}
           style={{ width: '100%', maxWidth: 420, height: 'auto', display: 'block', margin: '0 auto' }}>
        <path d="M96 50 C82 84 74 124 82 166 C88 198 322 198 328 166 C336 124 328 84 314 50 C278 72 132 72 96 50Z"
              fill="#fff" stroke="var(--line)" strokeWidth="2" />
        <path d="M96 50 C140 30 270 30 314 50" fill="none" stroke="#b7b2a8" strokeWidth="5" strokeLinecap="round" />
        <text x="210" y="24" textAnchor="middle" fontSize="15" fontWeight="800" fill="#333">{title}</text>
        {expanded.map((ball, i) => {
          const col = i % 5;
          const row = Math.floor(i / 5);
          const x = 138 + col * 36 + (row % 2) * 10;
          const y = 86 + row * 34;
          return (
            <g key={ball.key}>
              <circle cx={x} cy={y} r="14" fill={ball.color} stroke="#fff" strokeWidth="2" />
              <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">{ball.label}</text>
            </g>
          );
        })}
        <rect x="100" y="174" width="220" height="30" rx="8" fill="var(--accent-soft)" />
        <text x="210" y="194" textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--accent)">
          {targetLabel}: {fraction}
        </text>
      </svg>
    </div>
  );
}
