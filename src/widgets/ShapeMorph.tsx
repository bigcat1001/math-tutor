import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'shapeMorph' }>, 'kind'>;
type Phase = 'initial' | 'final';

const W = 360, H = 220;

export function ShapeMorph(props: Props) {
  const [phase, setPhase] = useState<Phase>('initial');
  const isFinal = phase === 'final';
  return (
    <div className="widget shape-morph" data-testid="shape-morph" data-phase={phase}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="割补法演示"
           style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }}>
        {props.mode === 'parallelogramToRect' && <ParallelogramScene {...props} isFinal={isFinal} />}
        {props.mode === 'triangleDoubled'    && <TriangleScene     {...props} isFinal={isFinal} />}
        {props.mode === 'trapezoidDoubled'   && <TrapezoidScene    {...props} isFinal={isFinal} />}
      </svg>
      <div className="shape-morph-controls" style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 10 }}>
        <button onClick={() => setPhase('final')} disabled={isFinal}>▶ 看怎么变</button>
        <button onClick={() => setPhase('initial')} disabled={!isFinal}>⟲ 重新放一遍</button>
      </div>
      {isFinal && <FormulaCaption {...props} />}
    </div>
  );
}

/* 几何场景:平行四边形 → 长方形 */
function ParallelogramScene({ base, height, slant = 30, labelBase, labelHeight, isFinal }:
  Props & { isFinal: boolean }) {
  // 把图形居中
  const totalW = base + (slant ?? 30);
  const cx = (W - totalW) / 2, cy = (H - height) / 2;
  // 切口在 x = cx + slant(从 TL 垂直下来到 bottom)
  const cutX = cx + slant;
  // 左边三角形:BL=(cx, cy+height), 切口下=(cx+slant, cy+height), TL=(cx+slant, cy)
  const leftTriPoints = `${cx},${cy + height} ${cx + slant},${cy + height} ${cx + slant},${cy}`;
  // 右边梯形:TL=(cx+slant, cy), TR=(cx+slant+base, cy), BR=(cx+base, cy+height), 切口下=(cx+slant, cy+height)
  const rightTrapPoints = `${cx + slant},${cy} ${cx + slant + base},${cy} ${cx + base},${cy + height} ${cx + slant},${cy + height}`;
  // final 状态:三角形向右平移 base
  const leftTriTransform = isFinal ? `translate(${base},0)` : 'translate(0,0)';
  return (
    <g>
      {/* 切线虚线(仅 initial) */}
      {!isFinal && (
        <line x1={cutX} y1={cy} x2={cutX} y2={cy + height} stroke="var(--muted)" strokeDasharray="4,3" />
      )}
      {/* 右边梯形(不动) */}
      <polygon points={rightTrapPoints} fill="rgba(47,125,79,0.18)" stroke="var(--accent)" strokeWidth="1.5" />
      {/* 左边三角形(动) */}
      <polygon points={leftTriPoints} fill="rgba(192,57,43,0.18)" stroke="var(--warn)" strokeWidth="1.5"
               style={{ transition: 'transform 800ms ease-out' }}
               transform={leftTriTransform} />
      {/* 底/高标注 */}
      {labelBase && <text x={cx + (slant + base) / 2 - (isFinal ? 0 : slant / 2)} y={cy + height + 18} textAnchor="middle" fontSize="12" fill="var(--muted)">底 = {labelBase}</text>}
      {labelHeight && <text x={cutX - 10} y={cy + height / 2} textAnchor="end" fontSize="12" fill="var(--muted)">高 = {labelHeight}</text>}
    </g>
  );
}

/* 三角形双拼 */
function TriangleScene({ base, height, labelBase, labelHeight, isFinal }: Props & { isFinal: boolean }) {
  const cx = (W - base) / 2;
  const cy = (H - height) / 2 + 20; // 整体下移让上面有空间放副本
  const apexX = cx + base * 0.35; // 偏左一点的三角形(非等腰)
  const apex = `${apexX},${cy}`;
  const bl = `${cx},${cy + height}`;
  const br = `${cx + base},${cy + height}`;
  const original = `${apex} ${bl} ${br}`;
  // 副本旋转 180° 关于 BR-apex 边中点;最终落在 (apex)-(base+apex_x, 0)-(base, h)
  // 用 transform 简化:把同一个三角形 rotate(180, midX, midY),midX/midY 为 BR-apex 边中点
  const midX = (cx + base + apexX) / 2;
  const midY = (cy + cy + height) / 2;
  const finalTransform = `rotate(180 ${midX} ${midY})`;
  // initial 时副本透明且偏右上
  const initTransform = `${finalTransform} translate(80,-40)`;
  const copyTransform = isFinal ? finalTransform : initTransform;
  const copyOpacity = isFinal ? 0.85 : 0;
  return (
    <g>
      {/* 原三角形 */}
      <polygon points={original} fill="rgba(47,125,79,0.18)" stroke="var(--accent)" strokeWidth="1.5" />
      {/* 副本 */}
      <polygon points={original} fill="rgba(192,57,43,0.18)" stroke="var(--warn)" strokeWidth="1.5"
               style={{ transition: 'transform 800ms ease-out, opacity 600ms ease-out' }}
               transform={copyTransform} opacity={copyOpacity} />
      {/* 标注 */}
      {labelBase && <text x={cx + base / 2} y={cy + height + 18} textAnchor="middle" fontSize="12" fill="var(--muted)">底 = {labelBase}</text>}
      {labelHeight && <text x={cx - 10} y={cy + height / 2} textAnchor="end" fontSize="12" fill="var(--muted)">高 = {labelHeight}</text>}
    </g>
  );
}

/* 梯形双拼 */
function TrapezoidScene({ base, height, topBase = 60, labelBase, labelHeight, labelTopBase, isFinal }:
  Props & { isFinal: boolean }) {
  const cx = (W - base) / 2;
  const cy = (H - height) / 2 + 20;
  const tlX = cx + (base - topBase) / 2;
  const trX = cx + (base + topBase) / 2;
  const bl = `${cx},${cy + height}`;
  const br = `${cx + base},${cy + height}`;
  const tl = `${tlX},${cy}`;
  const tr = `${trX},${cy}`;
  const original = `${bl} ${br} ${tr} ${tl}`;
  // 旋转中心:BR-TR 中点
  const midX = (cx + base + trX) / 2;
  const midY = (cy + height + cy) / 2;
  const finalTransform = `rotate(180 ${midX} ${midY})`;
  const initTransform = `${finalTransform} translate(80,-40)`;
  const copyTransform = isFinal ? finalTransform : initTransform;
  const copyOpacity = isFinal ? 0.85 : 0;
  return (
    <g>
      <polygon points={original} fill="rgba(47,125,79,0.18)" stroke="var(--accent)" strokeWidth="1.5" />
      <polygon points={original} fill="rgba(192,57,43,0.18)" stroke="var(--warn)" strokeWidth="1.5"
               style={{ transition: 'transform 800ms ease-out, opacity 600ms ease-out' }}
               transform={copyTransform} opacity={copyOpacity} />
      {labelTopBase && <text x={(tlX + trX) / 2} y={cy - 6} textAnchor="middle" fontSize="12" fill="var(--muted)">上底 = {labelTopBase}</text>}
      {labelBase && <text x={cx + base / 2} y={cy + height + 18} textAnchor="middle" fontSize="12" fill="var(--muted)">下底 = {labelBase}</text>}
      {labelHeight && <text x={cx - 10} y={cy + height / 2} textAnchor="end" fontSize="12" fill="var(--muted)">高 = {labelHeight}</text>}
    </g>
  );
}

function FormulaCaption({ mode, labelBase, labelHeight, labelTopBase }:
  Pick<Props, 'mode' | 'labelBase' | 'labelHeight' | 'labelTopBase'>) {
  const b = labelBase ?? '底';
  const h = labelHeight ?? '高';
  const tb = labelTopBase ?? '上底';
  if (mode === 'parallelogramToRect') {
    return <p className="shape-morph-formula" style={{ textAlign: 'center', marginTop: 6, fontWeight: 700, color: 'var(--accent)' }}>
      平行四边形面积 = 底 × 高 = {b} × {h}
    </p>;
  }
  if (mode === 'triangleDoubled') {
    return <p className="shape-morph-formula" style={{ textAlign: 'center', marginTop: 6, fontWeight: 700, color: 'var(--accent)' }}>
      三角形面积 = 底 × 高 ÷ 2 = {b} × {h} ÷ 2
    </p>;
  }
  return <p className="shape-morph-formula" style={{ textAlign: 'center', marginTop: 6, fontWeight: 700, color: 'var(--accent)' }}>
    梯形面积 = (上底 + 下底) × 高 ÷ 2 = ({tb} + {b}) × {h} ÷ 2
  </p>;
}
