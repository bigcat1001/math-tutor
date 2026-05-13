import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'realNumberLine' }>, 'kind'>;

const W = 520;
const H = 100;
const PAD = 40;

export function RealNumberLine({ min, max, marks }: Props) {
  const range = max - min;
  const toX = (v: number) => PAD + ((v - min) / range) * (W - 2 * PAD);

  return (
    <div data-testid="real-number-line" style={{ padding: 16, border: '1px solid #ddd', borderRadius: 8, overflowX: 'auto' }}>
      <svg width={W} height={H} style={{ display: 'block', margin: '0 auto' }}>
        {/* 数轴主线 */}
        <line x1={PAD - 10} y1={H / 2} x2={W - PAD + 10} y2={H / 2} stroke="#333" strokeWidth={2} />
        {/* 箭头 */}
        <polygon points={`${W - PAD + 10},${H / 2} ${W - PAD + 2},${H / 2 - 5} ${W - PAD + 2},${H / 2 + 5}`} fill="#333" />

        {/* 刻度和标记 */}
        {marks.map((m) => {
          const x = toX(m.value);
          const irrational = m.isIrrational === true;

          return (
            <g
              key={m.label}
              data-testid={`mark-${m.label}`}
              data-irrational={String(irrational)}
            >
              {irrational ? (
                /* 无理数:红色三角形 */
                <polygon
                  points={`${x},${H / 2 - 12} ${x - 7},${H / 2 + 4} ${x + 7},${H / 2 + 4}`}
                  fill="none"
                  stroke="#e33"
                  strokeWidth={1.8}
                />
              ) : (
                /* 有理数:黑色圆点 */
                <circle cx={x} cy={H / 2} r={5} fill="#333" />
              )}

              {/* 竖刻度线 */}
              <line
                x1={x}
                y1={H / 2 - 14}
                x2={x}
                y2={H / 2 + 14}
                stroke={irrational ? '#e33' : '#555'}
                strokeWidth={1.2}
              />

              {/* 标签 */}
              <text
                x={x}
                y={H / 2 + 28}
                textAnchor="middle"
                fontSize={13}
                fill={irrational ? '#c00' : '#333'}
                fontFamily="serif"
                title={irrational ? '无理数' : undefined}
              >
                {m.label}
              </text>

              {/* 无理数 tooltip 文字 */}
              {irrational && (
                <text
                  x={x}
                  y={H / 2 - 18}
                  textAnchor="middle"
                  fontSize={10}
                  fill="#e33"
                  fontFamily="sans-serif"
                >
                  无理数
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
