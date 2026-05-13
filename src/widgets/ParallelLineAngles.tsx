import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'parallelLineAngles' }>, 'kind'>;

// 两条平行线 y 坐标
const Y1 = 80, Y2 = 200;
// 截线起点和终点
const TX0 = 80, TX1 = 320;
const W = 400, H = 280;

// 截线斜率相关: 截线从左下到右上
// 截线与上平行线交点 (intersection with y=Y1)
// 截线与下平行线交点 (intersection with y=Y2)
// 截线方向向量由 angle 决定
function getIntersections(angle: number) {
  // angle 是截线与平行线的夹角(度)
  const rad = (angle * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = -Math.sin(rad); // SVG y 轴向下
  // 上交点 P1: y=Y1
  // 参数 t1: Y1 = midY + t1 * dy → t1 = (Y1 - midY) / dy
  const midX = (TX0 + TX1) / 2;
  const midY = (Y1 + Y2) / 2;
  const len = 140;
  const t1 = (Y1 - midY) / dy;
  const p1x = midX + t1 * dx;
  const t2 = (Y2 - midY) / dy;
  const p2x = midX + t2 * dx;
  // 截线端点 (延伸)
  const tStart = -len / Math.sqrt(dx * dx + dy * dy);
  const tEnd = len / Math.sqrt(dx * dx + dy * dy);
  return {
    p1: { x: p1x, y: Y1 },
    p2: { x: p2x, y: Y2 },
    lineStart: { x: midX + tStart * dx, y: midY + tStart * dy },
    lineEnd: { x: midX + tEnd * dx, y: midY + tEnd * dy },
  };
}

// 角 1-8 与高亮模式的映射
// 上交点: 1(右上), 2(右下), 3(左下), 4(左上)
// 下交点: 5(右上), 6(右下), 7(左下), 8(左上)
const CORRESPONDING = [[1, 5], [2, 6], [3, 7], [4, 8]]; // 同位角
const ALTERNATE_INTERIOR = [[3, 5], [2, 8]];             // 内错角 (夹在两平行线间)
const CO_INTERIOR = [[2, 5], [3, 8]];                    // 同旁内角 (夹在两平行线间且同侧)

type HighlightMode = 'none' | 'corresponding' | 'alternate' | 'coInterior';

// 每个角相对于交点的标签偏移 (offset for number label)
const ANGLE_OFFSETS: { dx: number; dy: number }[] = [
  { dx: 12, dy: -14 },  // 1: 右上
  { dx: 12, dy: 14 },   // 2: 右下
  { dx: -12, dy: 14 },  // 3: 左下
  { dx: -12, dy: -14 }, // 4: 左上
  { dx: 12, dy: -14 },  // 5: 右上
  { dx: 12, dy: 14 },   // 6: 右下
  { dx: -12, dy: 14 },  // 7: 左下
  { dx: -12, dy: -14 }, // 8: 左上
];

export function ParallelLineAngles({ angle }: Props) {
  const [mode, setMode] = useState<HighlightMode>('none');
  const { p1, p2, lineStart, lineEnd } = getIntersections(angle);

  function highlightedAngles(): Set<number> {
    if (mode === 'corresponding') return new Set(CORRESPONDING.flat());
    if (mode === 'alternate') return new Set(ALTERNATE_INTERIOR.flat());
    if (mode === 'coInterior') return new Set(CO_INTERIOR.flat());
    return new Set();
  }
  const highlighted = highlightedAngles();

  function toggleMode(m: HighlightMode) {
    setMode((prev) => (prev === m ? 'none' : m));
  }

  return (
    <div className="widget" data-testid="parallel-line-angles">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="平行线与截线">
        {/* 两条平行线 */}
        <line x1={20} y1={Y1} x2={W - 20} y2={Y1} stroke="#555" strokeWidth={2} />
        <line x1={20} y1={Y2} x2={W - 20} y2={Y2} stroke="#555" strokeWidth={2} />
        {/* 平行标记 >> */}
        <text x={W - 16} y={Y1 + 4} fontSize="12" fill="#555">&gt;&gt;</text>
        <text x={W - 16} y={Y2 + 4} fontSize="12" fill="#555">&gt;&gt;</text>

        {/* 截线 */}
        <line
          x1={lineStart.x} y1={lineStart.y}
          x2={lineEnd.x} y2={lineEnd.y}
          stroke="#333" strokeWidth={2}
        />

        {/* 角度标记 + 数字 (8个角) */}
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
          const isUpper = n <= 4;
          const px = isUpper ? p1.x : p2.x;
          const py = isUpper ? p1.y : p2.y;
          const off = ANGLE_OFFSETS[n - 1];
          const isHighlighted = highlighted.has(n);
          return (
            <g key={n} data-testid={`angle-${n}`} data-highlight={String(isHighlighted)}>
              <circle
                cx={px + off.dx * 0.7}
                cy={py + off.dy * 0.7}
                r={10}
                fill={isHighlighted ? '#ff9800' : '#e0f0ff'}
                fillOpacity={0.7}
                stroke={isHighlighted ? '#e65100' : '#90caf9'}
                strokeWidth={1}
              />
              <text
                x={px + off.dx * 0.7}
                y={py + off.dy * 0.7 + 4}
                textAnchor="middle"
                fontSize="11"
                fill={isHighlighted ? '#b71c1c' : '#1565c0'}
                fontWeight={isHighlighted ? 'bold' : 'normal'}
              >
                {n}
              </text>
            </g>
          );
        })}
      </svg>

      {/* 控制按钮 */}
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginTop: 8 }}>
        <button
          onClick={() => toggleMode('corresponding')}
          style={{ background: mode === 'corresponding' ? '#ff9800' : undefined }}
        >
          同位角
        </button>
        <button
          onClick={() => toggleMode('alternate')}
          style={{ background: mode === 'alternate' ? '#ff9800' : undefined }}
        >
          内错角
        </button>
        <button
          onClick={() => toggleMode('coInterior')}
          style={{ background: mode === 'coInterior' ? '#ff9800' : undefined }}
        >
          同旁内角
        </button>
        <button onClick={() => setMode('none')}>⟲</button>
      </div>

      {/* 说明文字 */}
      {mode === 'corresponding' && <p style={{ textAlign: 'center', color: '#e65100' }}>同位角相等（∠1=∠5, ∠2=∠6, ∠3=∠7, ∠4=∠8）</p>}
      {mode === 'alternate' && <p style={{ textAlign: 'center', color: '#e65100' }}>内错角相等（∠3=∠5, ∠2=∠8）</p>}
      {mode === 'coInterior' && <p style={{ textAlign: 'center', color: '#e65100' }}>同旁内角互补（∠2+∠5=180°, ∠3+∠8=180°）</p>}
    </div>
  );
}
