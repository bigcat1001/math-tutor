import { useRef, useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'numberLine' }>, 'kind'>;

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }

/** 把数轴上的横坐标 clientX 映射成吸附到 step 的数；x0/x1 是数轴两端的横坐标 */
export function pxToValue(clientX: number, x0: number, x1: number, min: number, max: number, step: number): number {
  if (x1 === x0) return min;
  const ratio = clamp((clientX - x0) / (x1 - x0), 0, 1);
  const raw = min + ratio * (max - min);
  const snapped = Math.floor(raw / step + 0.5 - 1e-9) * step;
  return clamp(snapped, min, max);
}

const W = 440, PAD = 20, Y = 50;          // SVG 画布参数
const x0 = PAD, x1 = W - PAD;

export function NumberLine({ min, max, step, target }: Props) {
  const [value, setValue] = useState(0 >= min && 0 <= max ? 0 : min);
  const svgRef = useRef<SVGSVGElement>(null);

  const toX = (v: number) => x0 + ((v - min) / (max - min)) * (x1 - x0);
  const ticks: number[] = [];
  for (let v = min; v <= max; v += step) ticks.push(v);

  function setFromClientX(clientX: number) {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return;
    // 把屏幕 clientX 换算到 SVG 的 viewBox 坐标，再换算成数轴两端坐标
    const svgX = ((clientX - rect.left) / rect.width) * W;
    setValue(pxToValue(svgX, x0, x1, min, max, step));
  }
  function onPointerDown(e: React.PointerEvent) {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setFromClientX(e.clientX);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (e.buttons === 1) setFromClientX(e.clientX);
  }

  const hitTarget = target !== undefined && value === target;

  return (
    <div className="widget number-line">
      <svg ref={svgRef} viewBox={`0 0 ${W} 100`} role="img" aria-label="数轴" onPointerDown={onPointerDown} onPointerMove={onPointerMove}>
        <line x1={x0} y1={Y} x2={x1} y2={Y} stroke="#888" strokeWidth={2} />
        {ticks.map((v) => (
          <g key={v}>
            <line x1={toX(v)} y1={Y - 6} x2={toX(v)} y2={Y + 6} stroke="#888" />
            <text x={toX(v)} y={Y + 22} textAnchor="middle" fontSize="12">{v}</text>
          </g>
        ))}
        {target !== undefined && (
          <text x={toX(target)} y={Y - 14} textAnchor="middle" fontSize="13" fill="#2f7d4f">目标:{target}</text>
        )}
        <circle className="nl-point" cx={toX(value)} cy={Y} r={9} style={{ transition: 'cx 200ms ease-out' }} />
      </svg>
      <div className="readout" data-testid="nl-readout">这个点现在停在：{value}</div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={() => setValue((v) => clamp(v - step, min, max))}>← 往左一格</button>
        <button onClick={() => setValue((v) => clamp(v + step, min, max))}>往右一格 →</button>
        {target !== undefined && <button onClick={() => setValue(clamp(target, min, max))}>跳到 {target}</button>}
      </div>
      {target !== undefined && (
        <p className={hitTarget ? 'target-hit' : 'target-miss'}>{hitTarget ? '✓ 到啦！这就是 ' + target : '把点拖到（或用按钮挪到）目标 ' + target}</p>
      )}
    </div>
  );
}
