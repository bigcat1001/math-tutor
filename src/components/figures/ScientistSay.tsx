import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'scientistSay' }>, 'type'>;

const EMOJI: Record<Props['expression'], string> = {
  curious:  '🤔',
  aha:      '💡',
  wow:      '😮',
  excited:  '😄',
  thinking: '🧐',
};

export function ScientistSay({ expression, text }: Props) {
  const emoji = EMOJI[expression];
  // SVG layout: 280 × 80
  // left 40×40 circle avatar at (5,20); bubble starts at x=55
  const bx = 55, by = 8, bw = 212, bh = 64, br = 10;
  // triangle tip on left side of bubble
  const tipX = bx, tipMidY = by + bh / 2;

  return (
    <svg
      viewBox="0 0 280 80"
      width={280}
      height={80}
      aria-label={`科学家说(${expression}): ${text}`}
      data-testid="figure-scientistSay"
      style={{ display: 'block', margin: '8px auto', overflow: 'visible' }}
    >
      {/* avatar circle */}
      <circle cx={25} cy={40} r={20} fill="#e8f4f8" stroke="#90caf9" strokeWidth={1.5} />
      {/* emoji inside circle */}
      <text x={25} y={46} textAnchor="middle" fontSize={20} data-testid="scientist-emoji">
        {emoji}
      </text>

      {/* bubble background */}
      <rect x={bx} y={by} width={bw} height={bh} rx={br} ry={br}
            fill="#fffde7" stroke="#ffd54f" strokeWidth={1.5} />
      {/* triangle pointer */}
      <polygon
        points={`${tipX},${tipMidY - 7} ${tipX - 10},${tipMidY} ${tipX},${tipMidY + 7}`}
        fill="#fffde7" stroke="#ffd54f" strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {/* cover stroke between triangle and bubble */}
      <line x1={tipX} y1={tipMidY - 6} x2={tipX} y2={tipMidY + 6} stroke="#fffde7" strokeWidth={2} />

      {/* text inside bubble — wrap via foreignObject for multi-line */}
      <foreignObject x={bx + 8} y={by + 4} width={bw - 16} height={bh - 8}>
        <div
          xmlns="http://www.w3.org/1999/xhtml"
          style={{
            fontSize: 12,
            lineHeight: 1.4,
            color: '#4a3f00',
            wordBreak: 'break-all',
            overflow: 'hidden',
            maxHeight: bh - 8,
          }}
          data-testid="scientist-text"
        >
          {text}
        </div>
      </foreignObject>
    </svg>
  );
}
