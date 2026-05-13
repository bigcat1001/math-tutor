import { useRef, useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'thermometer' }>, 'kind'>;

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }

export function Thermometer({ min, max, start, markers = [] }: Props) {
  const [value, setValue] = useState(clamp(start, min, max));
  const tubeRef = useRef<HTMLDivElement>(null);

  function setFromClientY(clientY: number) {
    const el = tubeRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.height === 0) return;
    const fromBottom = clamp(rect.bottom - clientY, 0, rect.height);
    const ratio = fromBottom / rect.height;
    setValue(Math.round(min + ratio * (max - min)));
  }
  function onPointerDown(e: React.PointerEvent) {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setFromClientY(e.clientY);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (e.buttons === 1) setFromClientY(e.clientY);
  }

  const fillPct = ((value - min) / (max - min)) * 100;

  const tubeHeight = 220;
  const scaleMarks = [max, ...(0 > min && 0 < max ? [0] : []), min];

  return (
    <div className="widget thermometer">
      <div className="scale" aria-hidden style={{ position: 'relative', height: tubeHeight }}>
        {scaleMarks.map((v) => (
          <span
            key={v}
            style={{
              position: 'absolute',
              bottom: `${((v - min) / (max - min)) * 100}%`,
              transform: 'translateY(50%)',
              whiteSpace: 'nowrap',
              fontWeight: v === 0 ? 700 : undefined,
            }}
          >{v}℃</span>
        ))}
      </div>
      <div
        className="tube"
        ref={tubeRef}
        style={{ height: tubeHeight }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
      >
        <div className="mercury" style={{ height: `${fillPct}%`, transition: 'height 300ms ease-out' }} />
        {0 > min && 0 < max && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: `${((0 - min) / (max - min)) * 100}%`,
              borderTop: '1px dashed var(--muted)',
              pointerEvents: 'none',
            }}
          />
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="readout" data-testid="thermo-readout">现在：{value}℃</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setValue((v) => clamp(v + 1, min, max))}>调高一点</button>
          <button onClick={() => setValue((v) => clamp(v - 1, min, max))}>调低一点</button>
          <button onClick={() => setValue(clamp(start, min, max))}>回到 {start}℃</button>
        </div>
        {markers.length > 0 && (
          <ul className="markers">
            {markers.map((m, i) => (
              <li key={i}>
                <button onClick={() => setValue(clamp(m.value, min, max))}>{m.value}℃</button> ← {m.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
