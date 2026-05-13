import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'boxNet' }>, 'kind'>;

const S = 18; // 每单位长度 px

export function BoxNet({ length, width, height, unit = 'cm' }: Props) {
  const [phase, setPhase] = useState<'flat' | 'folded'>('flat');

  const surfaceArea = 2 * (length * width + length * height + width * height);

  // 展开图布局(十字形):
  //         [Top:    L×W]
  // [Left:  [Front:  L×H] [Right: [Back:
  //  W×H]                   W×H]   L×H]
  //         [Bottom: L×W]

  // 中心 = Front 面;以 length=L、height=H、width=W 计算
  const cx = 200, cy = 140;
  const fx = cx - (length * S) / 2, fy = cy - (height * S) / 2;
  const tx = fx,         ty = fy - width * S;
  const bx = fx,         by = fy + height * S;
  const lx = fx - width * S, ly = fy;
  const rx = fx + length * S, ry = fy;
  const bbx = rx + width * S, bby = fy;

  const opacity = phase === 'folded' ? 0.3 : 1;
  const transform = phase === 'folded' ? `scale(0.5)` : 'scale(1)';

  return (
    <div className="widget box-net" data-testid="box-net" data-phase={phase}>
      <svg viewBox="0 0 420 320" style={{ width: '100%', maxWidth: 420, height: 'auto', display: 'block', margin: '0 auto' }} role="img" aria-label="长方体展开图">
        <g style={{ transition: 'transform 700ms, opacity 700ms', opacity, transformOrigin: `${cx}px ${cy}px`, transform }}>
          {/* Front */}
          <rect x={fx} y={fy} width={length * S} height={height * S} fill="rgba(66,165,245,0.4)" stroke="#444" />
          <text x={fx + length * S / 2} y={fy + height * S / 2 + 4} textAnchor="middle" fontSize="10" fill="#222">{length}×{height}={length * height}</text>
          {/* Top */}
          <rect x={tx} y={ty} width={length * S} height={width * S} fill="rgba(255,209,102,0.4)" stroke="#444" />
          <text x={tx + length * S / 2} y={ty + width * S / 2 + 4} textAnchor="middle" fontSize="10" fill="#222">{length}×{width}={length * width}</text>
          {/* Bottom */}
          <rect x={bx} y={by} width={length * S} height={width * S} fill="rgba(255,209,102,0.4)" stroke="#444" />
          <text x={bx + length * S / 2} y={by + width * S / 2 + 4} textAnchor="middle" fontSize="10" fill="#222">{length}×{width}={length * width}</text>
          {/* Left */}
          <rect x={lx} y={ly} width={width * S} height={height * S} fill="rgba(38,166,154,0.4)" stroke="#444" />
          <text x={lx + width * S / 2} y={ly + height * S / 2 + 4} textAnchor="middle" fontSize="10" fill="#222">{width}×{height}={width * height}</text>
          {/* Right */}
          <rect x={rx} y={ry} width={width * S} height={height * S} fill="rgba(38,166,154,0.4)" stroke="#444" />
          <text x={rx + width * S / 2} y={ry + height * S / 2 + 4} textAnchor="middle" fontSize="10" fill="#222">{width}×{height}={width * height}</text>
          {/* Back(在 Right 右边) */}
          <rect x={bbx} y={bby} width={length * S} height={height * S} fill="rgba(66,165,245,0.4)" stroke="#444" />
          <text x={bbx + length * S / 2} y={bby + height * S / 2 + 4} textAnchor="middle" fontSize="10" fill="#222">{length}×{height}={length * height}</text>
        </g>
        {phase === 'folded' && (
          <text x={cx} y={cy + 20} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--accent)">↑ 折起来就是长方体</text>
        )}
      </svg>
      <p style={{ textAlign: 'center', marginTop: 4, fontWeight: 700, color: 'var(--accent)' }}>
        表面积 = 2 × ({length}×{width} + {length}×{height} + {width}×{height}) = 2 × {length * width + length * height + width * height} = {surfaceArea} {unit}²
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={() => setPhase('folded')} disabled={phase === 'folded'}>▶ 折起来</button>
        <button onClick={() => setPhase('flat')} disabled={phase === 'flat'}>⟲ 摊开</button>
      </div>
    </div>
  );
}
