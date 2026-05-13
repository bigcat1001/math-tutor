import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'areaUnitGrid' }>, 'kind'>;

const W = 320, H = 320, PAD = 24;
const inner = W - PAD * 2;

export function AreaUnitGrid({ bigSide, bigUnit, bigAreaLabel, smallSide, smallUnit, smallAreaLabel, gridLinesPerSide }: Props) {
  const [zoomedIn, setZoomedIn] = useState(false);
  const lines = Array.from({ length: gridLinesPerSide - 1 }, (_, i) => (i + 1) * (inner / gridLinesPerSide));
  return (
    <div className="widget area-unit-grid" data-testid="area-unit-grid" style={{ maxWidth: 380, margin: '0 auto' }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="面积单位换算示意"
           style={{ width: '100%', height: 'auto', display: 'block' }}>
        {/* 大方格外框 */}
        <rect x={PAD} y={PAD} width={inner} height={inner} fill="rgba(47,125,79,0.10)" stroke="var(--accent)" strokeWidth="2" />
        {/* 边长标注 */}
        <text x={PAD + inner / 2} y={PAD - 8} textAnchor="middle" fontSize="12" fill="var(--ink)" fontWeight="600">
          {zoomedIn ? `${smallSide} ${smallUnit}` : `${bigSide} ${bigUnit}`}
        </text>
        <text x={PAD - 6} y={PAD + inner / 2} textAnchor="end" fontSize="12" fill="var(--ink)" fontWeight="600">
          {zoomedIn ? `${smallSide} ${smallUnit}` : `${bigSide} ${bigUnit}`}
        </text>
        {/* 细网格(放大状态出现) */}
        <g style={{ transition: 'opacity 400ms ease-out', opacity: zoomedIn ? 1 : 0 }}>
          {lines.map((d, i) => (
            <line key={`v${i}`} x1={PAD + d} y1={PAD} x2={PAD + d} y2={PAD + inner} stroke="var(--line)" strokeWidth="0.5" />
          ))}
          {lines.map((d, i) => (
            <line key={`h${i}`} x1={PAD} y1={PAD + d} x2={PAD + inner} y2={PAD + d} stroke="var(--line)" strokeWidth="0.5" />
          ))}
        </g>
        {/* 中心文字 — 完整标签放在一个 text 里供测试检测 */}
        <text x={W / 2} y={H / 2 - 6} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--accent)">
          {zoomedIn ? smallAreaLabel : bigAreaLabel}
        </text>
      </svg>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 10 }}>
        <button onClick={() => setZoomedIn(true)} disabled={zoomedIn}>🔍 放大看里面</button>
        <button onClick={() => setZoomedIn(false)} disabled={!zoomedIn}>⟲ 缩回去</button>
      </div>
    </div>
  );
}
