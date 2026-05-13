import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'decimalAreaMini' }>, 'type'>;

const W = 360;
const PAD = 42;
const GRID = 220;

export function DecimalAreaMini({ columns, rows, xCount, yCount, xLabel, yLabel, resultLabel }: Props) {
  const cellW = GRID / columns;
  const cellH = GRID / rows;

  return (
    <div className="figure figure-decimal-area-mini" data-testid="figure-decimalAreaMini">
      <svg viewBox={`0 0 ${W} 300`} role="img" aria-label={`${xLabel} 与 ${yLabel} 的面积模型`}
           style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }}>
        <rect x={PAD} y={PAD} width={GRID} height={GRID} rx="4" fill="#fff" stroke="var(--line)" />
        <rect x={PAD} y={PAD} width={xCount * cellW} height={GRID} fill="rgba(47,125,79,0.18)" />
        <rect x={PAD} y={PAD} width={GRID} height={yCount * cellH} fill="rgba(59,127,184,0.18)" />
        <rect x={PAD} y={PAD} width={xCount * cellW} height={yCount * cellH}
              fill="rgba(192,57,43,0.28)" stroke="var(--warn)" strokeWidth="2" />

        {Array.from({ length: columns + 1 }, (_, i) => (
          <line key={`v${i}`} x1={PAD + i * cellW} y1={PAD} x2={PAD + i * cellW} y2={PAD + GRID}
                stroke={i === 0 || i === columns ? '#aaa' : '#dedbd2'} strokeWidth={i === 0 || i === columns ? 1.2 : 0.8} />
        ))}
        {Array.from({ length: rows + 1 }, (_, i) => (
          <line key={`h${i}`} x1={PAD} y1={PAD + i * cellH} x2={PAD + GRID} y2={PAD + i * cellH}
                stroke={i === 0 || i === rows ? '#aaa' : '#dedbd2'} strokeWidth={i === 0 || i === rows ? 1.2 : 0.8} />
        ))}

        <text x={PAD + (xCount * cellW) / 2} y={PAD - 14} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--accent)">
          {xLabel}
        </text>
        <text x={PAD + GRID + 18} y={PAD + (yCount * cellH) / 2} textAnchor="middle" fontSize="13" fontWeight="700"
              fill="#3b7fb8" transform={`rotate(90 ${PAD + GRID + 18} ${PAD + (yCount * cellH) / 2})`}>
          {yLabel}
        </text>
        <text x={PAD + (xCount * cellW) / 2} y={PAD + (yCount * cellH) / 2 + 5}
              textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--warn)">
          {resultLabel}
        </text>
        <text x={PAD + GRID / 2} y={286} textAnchor="middle" fontSize="11" fill="var(--muted)">
          红色重叠部分就是两个小数相乘的结果
        </text>
      </svg>
    </div>
  );
}
