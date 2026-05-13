import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'volumeFill' }>, 'kind'>;

export function VolumeFill({ container, fillType, unit = 'cm' }: Props) {
  const [phase, setPhase] = useState<'empty' | 'filled'>('empty');
  const volume = container.length * container.width * container.height;

  // 2D 侧视图:宽 length × 高 height(忽略 width 维度,视觉上)
  const W = 220, H = 160, padX = 20, padY = 20;
  const cw = W - padX * 2, ch = H - padY * 2;
  const fillH = phase === 'filled' ? ch : 0;

  const fillColor = fillType === 'water' ? 'rgba(66,165,245,0.6)' : 'rgba(255,209,102,0.6)';

  return (
    <div className="widget volume-fill" data-testid="volume-fill" data-phase={phase} style={{ textAlign: 'center' }}>
      <svg viewBox={`0 0 ${W} ${H + 50}`} style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }} role="img" aria-label="容器填充">
        {/* 容器 — 透明三边(底 + 两侧),无顶 */}
        <line x1={padX} y1={padY} x2={padX} y2={padY + ch} stroke="#444" strokeWidth="2" />
        <line x1={padX + cw} y1={padY} x2={padX + cw} y2={padY + ch} stroke="#444" strokeWidth="2" />
        <line x1={padX} y1={padY + ch} x2={padX + cw} y2={padY + ch} stroke="#444" strokeWidth="2" />
        {/* 填充 */}
        <rect x={padX} y={padY + ch - fillH} width={cw} height={fillH} fill={fillColor} stroke="none" style={{ transition: 'height 900ms ease-out, y 900ms ease-out' }} />
        {/* 尺寸标注 */}
        <text x={padX + cw / 2} y={padY + ch + 18} textAnchor="middle" fontSize="11" fill="#444">底面:长 × 宽 = {container.length} × {container.width} = {container.length * container.width} {unit}²</text>
        <text x={padX - 10} y={padY + ch / 2} textAnchor="end" fontSize="11" fill="#444">高 = {container.height} {unit}</text>
      </svg>
      <p style={{ marginTop: 4, fontWeight: 700, color: 'var(--accent)' }}>
        容积 = 长 × 宽 × 高 = {container.length} × {container.width} × {container.height} = <strong>{volume} {unit}³</strong>
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={() => setPhase('filled')} disabled={phase === 'filled'}>▶ 注满</button>
        <button onClick={() => setPhase('empty')} disabled={phase === 'empty'}>⟲ 倒空</button>
      </div>
    </div>
  );
}
