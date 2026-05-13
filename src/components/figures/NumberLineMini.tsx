import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'numberLineMini' }>, 'type'>;

const toneColor: Record<'pos' | 'neg' | 'neutral', string> = {
  pos: 'var(--accent)',
  neg: 'var(--warn)',
  neutral: '#444',
};

const W = 360, PAD = 24, Y = 60;
const X0 = PAD, X1 = W - PAD;

export function NumberLineMini({ min, max, step = 1, marks, connectors, directionLabels }: Props) {
  const toX = (v: number) => X0 + ((v - min) / (max - min)) * (X1 - X0);
  const ticks: number[] = [];
  for (let v = min; v <= max; v += step) ticks.push(v);

  return (
    <div className="figure figure-number-line-mini" data-testid="figure-numberLineMini">
      <svg viewBox={`0 0 ${W} 120`} role="img" aria-label="数轴示意"
           style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }}>
        <defs>
          <marker id="nlm-arr-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="#888" />
          </marker>
          <marker id="nlm-arr-l" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M10,0 L0,5 L10,10 z" fill="#888" />
          </marker>
        </defs>
        {/* direction labels (axis 上方两端) */}
        {directionLabels?.left  && <text x={X0} y={Y - 22} fontSize="11" fill="var(--warn)" fontWeight="700">{directionLabels.left}</text>}
        {directionLabels?.right && <text x={X1} y={Y - 22} fontSize="11" fill="var(--accent)" fontWeight="700" textAnchor="end">{directionLabels.right}</text>}
        {/* 轴 */}
        <line x1={X0} y1={Y} x2={X1} y2={Y} stroke="#888" strokeWidth="1.5" markerEnd="url(#nlm-arr-r)" markerStart="url(#nlm-arr-l)" />
        {/* connectors(画在 axis 上方,带 label) */}
        {connectors?.map((c, i) => {
          const xa = toX(c.from), xb = toX(c.to);
          const midX = (xa + xb) / 2;
          return (
            <g key={`c${i}`}>
              <path d={`M${xa},${Y - 6} L${xa},${Y - 12} L${xb},${Y - 12} L${xb},${Y - 6}`} stroke="#aaa" strokeDasharray="3,3" fill="none" />
              {c.label && <text x={midX} y={Y - 16} textAnchor="middle" fontSize="11" fill="#555">{c.label}</text>}
            </g>
          );
        })}
        {/* ticks + tick label */}
        {ticks.map((v) => {
          const x = toX(v);
          const isOrigin = v === 0;
          const markTone = marks.find((m) => m.value === v)?.tone;
          return (
            <g key={`t${v}`}>
              <line x1={x} y1={Y - (isOrigin ? 8 : 4)} x2={x} y2={Y + (isOrigin ? 8 : 4)} stroke={isOrigin ? '#222' : '#888'} strokeWidth={isOrigin ? 2 : 1} />
              <text x={x} y={Y + 22} textAnchor="middle" fontSize="11"
                    fill={markTone ? toneColor[markTone] : (isOrigin ? '#222' : '#666')}
                    fontWeight={markTone || isOrigin ? 700 : 400}>
                {v}
              </text>
            </g>
          );
        })}
        {/* marks(实心圆) */}
        {marks.map((m, i) => (
          <circle key={`m${i}`} cx={toX(m.value)} cy={Y} r="5" fill={toneColor[m.tone ?? 'neutral']} />
        ))}
        {/* mark label(轴下方,在 tick 数字下面) */}
        {marks.map((m, i) => m.label && (
          <text key={`ml${i}`} x={toX(m.value)} y={Y + 42} textAnchor="middle" fontSize="11" fill={toneColor[m.tone ?? 'neutral']} fontWeight={700}>
            {m.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

