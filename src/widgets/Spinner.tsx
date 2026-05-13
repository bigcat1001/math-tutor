import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'spinner' }>, 'kind'> & {
  _random?: () => number;
};

function sample(sectors: { weight: number }[], rand: number): number {
  const total = sectors.reduce((s, x) => s + x.weight, 0);
  const target = rand * total;
  let acc = 0;
  for (let i = 0; i < sectors.length; i++) {
    acc += sectors[i].weight;
    if (target < acc) return i;
  }
  return sectors.length - 1;
}

export function Spinner({ sectors, showFrequency = true, _random = Math.random }: Props) {
  const [counts, setCounts] = useState<number[]>(() => sectors.map(() => 0));

  const spinN = (n: number) => {
    const next = counts.slice();
    for (let i = 0; i < n; i++) {
      const idx = sample(sectors, _random());
      next[idx] = next[idx] + 1;
    }
    setCounts(next);
  };
  const reset = () => setCounts(sectors.map(() => 0));

  const total = counts.reduce((s, x) => s + x, 0);
  const totalWeight = sectors.reduce((s, x) => s + x.weight, 0);

  // SVG 转盘
  const W = 280, R = 110, CX = W / 2, CY = R + 20;
  let angle = -Math.PI / 2; // 从顶部 12 点钟开始
  const arcs = sectors.map((s, i) => {
    const sweep = (s.weight / totalWeight) * Math.PI * 2;
    const x1 = CX + R * Math.cos(angle), y1 = CY + R * Math.sin(angle);
    angle += sweep;
    const x2 = CX + R * Math.cos(angle), y2 = CY + R * Math.sin(angle);
    const largeArc = sweep > Math.PI ? 1 : 0;
    const path = `M ${CX} ${CY} L ${x1} ${y1} A ${R} ${R} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    const mid = angle - sweep / 2;
    const lx = CX + R * 0.6 * Math.cos(mid), ly = CY + R * 0.6 * Math.sin(mid);
    return { path, color: s.color, lx, ly, label: s.label, count: counts[i] };
  });

  return (
    <div className="widget spinner" data-testid="spinner" style={{ textAlign: 'center' }}>
      <svg viewBox={`0 0 ${W} ${R * 2 + 40}`} style={{ width: '100%', maxWidth: 280, height: 'auto' }} role="img" aria-label="转盘">
        {arcs.map((a, i) => (
          <g key={i}>
            <path d={a.path} fill={a.color} stroke="#fff" strokeWidth="2" opacity={0.85} />
            <text x={a.lx} y={a.ly} textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="700" fill="#fff">{a.label}</text>
          </g>
        ))}
        {/* 指针 */}
        <polygon points={`${CX - 8},${CY - R - 4} ${CX + 8},${CY - R - 4} ${CX},${CY - R + 14}`} fill="#222" />
      </svg>
      <p>已转 <span data-testid="spinner-total" style={{ fontWeight: 700, color: 'var(--accent)' }}>{total}</span> 次</p>
      {showFrequency && total > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0', fontSize: 14 }}>
          {sectors.map((s, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
              <span style={{ width: 12, height: 12, background: s.color, display: 'inline-block', borderRadius: 2 }} />
              <span>{s.label}: <span data-testid={`spinner-count-${s.label}`}>{counts[i]}</span> 次 ({total > 0 ? ((counts[i] / total) * 100).toFixed(0) : 0}%)</span>
            </li>
          ))}
        </ul>
      )}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button onClick={() => spinN(1)}>转 1 次</button>
        <button onClick={() => spinN(10)}>转 10 次</button>
        <button onClick={() => spinN(100)}>转 100 次</button>
        <button onClick={reset}>⟲ 重头</button>
      </div>
    </div>
  );
}
