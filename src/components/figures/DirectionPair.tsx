import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'directionPair' }>, 'type'>;

const toneColor: Record<'pos' | 'neg' | 'neutral', string> = {
  pos: 'var(--accent)',
  neg: 'var(--warn)',
  neutral: 'var(--muted)',
};

export function DirectionPair({ centerLabel, left, right }: Props) {
  return (
    <div className="figure figure-direction-pair" data-testid="figure-directionPair">
      <svg viewBox="0 0 360 110" role="img" aria-label={`成对反方向: ${left.label} 与 ${right.label}`}
           style={{ width: '100%', maxWidth: 360, height: 'auto', display: 'block', margin: '0 auto' }}>
        <defs>
          <marker id="dp-arr-right" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill={toneColor[right.tone]} />
          </marker>
          <marker id="dp-arr-left" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
            <path d="M10,0 L0,5 L10,10 z" fill={toneColor[left.tone]} />
          </marker>
        </defs>
        {/* 左箭头(从中心出发指向左) */}
        <line x1="180" y1="55" x2="60" y2="55" stroke={toneColor[left.tone]} strokeWidth="2" markerEnd="url(#dp-arr-left)" />
        {/* 右箭头 */}
        <line x1="180" y1="55" x2="300" y2="55" stroke={toneColor[right.tone]} strokeWidth="2" markerEnd="url(#dp-arr-right)" />
        {/* 中心节点 */}
        <circle cx="180" cy="55" r="9" fill="var(--card)" stroke="#444" strokeWidth="1.5" />
        <text x="180" y="59" textAnchor="middle" fontSize="11" fontWeight="700" fill="#222">0</text>
        <text x="180" y="84" textAnchor="middle" fontSize="11" fill="var(--muted)">{centerLabel}</text>
        {/* 箭头文字 */}
        {left.arrowText && <text x="115" y="46" textAnchor="middle" fontSize="11" fill={toneColor[left.tone]}>{left.arrowText}</text>}
        {right.arrowText && <text x="245" y="46" textAnchor="middle" fontSize="11" fill={toneColor[right.tone]}>{right.arrowText}</text>}
        {/* 两端 label */}
        <text x="60" y="84" textAnchor="middle" fontSize="12" fill={toneColor[left.tone]} fontWeight="700">{left.label}</text>
        <text x="300" y="84" textAnchor="middle" fontSize="12" fill={toneColor[right.tone]} fontWeight="700">{right.label}</text>
      </svg>
    </div>
  );
}

