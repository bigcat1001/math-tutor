import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'inequalityNumberLine' }>, 'kind'>;

const W = 440, PAD = 40, Y = 60;
const x0 = PAD, x1 = W - PAD;

function toX(v: number, min: number, max: number): number {
  return x0 + ((v - min) / (max - min)) * (x1 - x0);
}

export function InequalityNumberLine({ min, max, conditions }: Props) {
  const ticks: number[] = [];
  for (let v = min; v <= max; v++) ticks.push(v);

  return (
    <div className="widget" data-testid="inequality-number-line">
      <svg viewBox={`0 0 ${W} 100`} role="img" aria-label="不等式数轴">
        {/* 数轴主线 */}
        <line x1={x0} y1={Y} x2={x1} y2={Y} stroke="#888" strokeWidth={2} />
        {/* 左箭头 */}
        <polygon points={`${x0},${Y} ${x0 + 8},${Y - 4} ${x0 + 8},${Y + 4}`} fill="#888" />
        {/* 右箭头 */}
        <polygon points={`${x1},${Y} ${x1 - 8},${Y - 4} ${x1 - 8},${Y + 4}`} fill="#888" />

        {/* 刻度 */}
        {ticks.map((v) => (
          <g key={v}>
            <line x1={toX(v, min, max)} y1={Y - 5} x2={toX(v, min, max)} y2={Y + 5} stroke="#888" />
            <text x={toX(v, min, max)} y={Y + 20} textAnchor="middle" fontSize="11" fill="#555">{v}</text>
          </g>
        ))}

        {/* 解集区间阴影 */}
        {conditions.length === 2 && (() => {
          const [c0, c1] = conditions;
          // 两个条件 → 区间
          const loCond = c0.value <= c1.value ? c0 : c1;
          const hiCond = c0.value <= c1.value ? c1 : c0;
          const shade0 = toX(loCond.value, min, max);
          const shade1 = toX(hiCond.value, min, max);
          return (
            <rect
              x={shade0}
              y={Y - 8}
              width={shade1 - shade0}
              height={16}
              fill="#4caf50"
              fillOpacity={0.3}
              data-testid="shade-interval"
            />
          );
        })()}
        {conditions.length === 1 && (() => {
          const c = conditions[0];
          const cx = toX(c.value, min, max);
          const goRight = c.op === '>' || c.op === '>=';
          return (
            <line
              x1={goRight ? cx : x0}
              y1={Y}
              x2={goRight ? x1 : cx}
              y2={Y}
              stroke="#4caf50"
              strokeWidth={6}
              strokeOpacity={0.7}
              data-testid="shade-ray"
            />
          );
        })()}

        {/* 端点圆 */}
        {conditions.map((c, i) => {
          const cx = toX(c.value, min, max);
          const filled = c.op === '>=' || c.op === '<=';
          return (
            <circle
              key={i}
              data-testid={`endpoint-${i}`}
              data-filled={String(filled)}
              cx={cx}
              cy={Y}
              r={7}
              fill={filled ? '#4caf50' : 'white'}
              stroke="#4caf50"
              strokeWidth={2}
            />
          );
        })}
      </svg>

      {/* 文字表示 */}
      <div style={{ textAlign: 'center', marginTop: 4, fontSize: 14 }}>
        {conditions.length === 1 && (
          <span>x {conditions[0].op} {conditions[0].value}</span>
        )}
        {conditions.length === 2 && (() => {
          const sorted = [...conditions].sort((a, b) => a.value - b.value);
          return (
            <span>
              {sorted[0].value} {sorted[0].op === '<' || sorted[0].op === '<=' ? sorted[0].op.replace('<', '>') : sorted[0].op.replace('>', '<')} x {sorted[1].op} {sorted[1].value}
            </span>
          );
        })()}
      </div>
    </div>
  );
}
