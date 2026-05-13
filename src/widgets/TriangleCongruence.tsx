import { useState, useEffect } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'triangleCongruence' }>, 'kind'>;

// SSS: highlight all 3 sides of both triangles
// SAS: highlight 2 sides + 1 included angle
// ASA: highlight 2 angles + 1 included side
// AAS: highlight 2 angles + 1 non-included side
type ElementKind = 'side' | 'angle';
type Element = { kind: ElementKind; idx: number; triangle: 1 | 2 };

const MODE_STEPS: Record<string, Element[][]> = {
  SSS: [
    [{ kind: 'side', idx: 0, triangle: 1 }, { kind: 'side', idx: 0, triangle: 2 }],
    [{ kind: 'side', idx: 1, triangle: 1 }, { kind: 'side', idx: 1, triangle: 2 }],
    [{ kind: 'side', idx: 2, triangle: 1 }, { kind: 'side', idx: 2, triangle: 2 }],
  ],
  SAS: [
    [{ kind: 'side', idx: 0, triangle: 1 }, { kind: 'side', idx: 0, triangle: 2 }],
    [{ kind: 'angle', idx: 0, triangle: 1 }, { kind: 'angle', idx: 0, triangle: 2 }],
    [{ kind: 'side', idx: 1, triangle: 1 }, { kind: 'side', idx: 1, triangle: 2 }],
  ],
  ASA: [
    [{ kind: 'angle', idx: 0, triangle: 1 }, { kind: 'angle', idx: 0, triangle: 2 }],
    [{ kind: 'side', idx: 0, triangle: 1 }, { kind: 'side', idx: 0, triangle: 2 }],
    [{ kind: 'angle', idx: 1, triangle: 1 }, { kind: 'angle', idx: 1, triangle: 2 }],
  ],
  AAS: [
    [{ kind: 'angle', idx: 0, triangle: 1 }, { kind: 'angle', idx: 0, triangle: 2 }],
    [{ kind: 'angle', idx: 1, triangle: 1 }, { kind: 'angle', idx: 1, triangle: 2 }],
    [{ kind: 'side', idx: 2, triangle: 1 }, { kind: 'side', idx: 2, triangle: 2 }],
  ],
};

const SIDE_COLORS = ['#e53935', '#1e88e5', '#43a047'];
const ANGLE_COLORS = ['#fb8c00', '#8e24aa', '#00acc1'];

function ptsToStr(pts: [number, number][]) {
  return pts.map(([x, y]) => `${x},${y}`).join(' ');
}

// Compute side midpoints for tick marks: sides are 0-1, 1-2, 2-0
function sideMidpoint(pts: [number, number][], idx: number): [number, number] {
  const a = pts[idx % pts.length];
  const b = pts[(idx + 1) % pts.length];
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}

function TriangleSVG({
  pts,
  label,
  highlightedSides,
  highlightedAngles,
}: {
  pts: [number, number][];
  label: string;
  highlightedSides: Set<number>;
  highlightedAngles: Set<number>;
}) {
  const VERTEX_LABELS = ['A', 'B', 'C'];
  return (
    <g>
      {/* Sides */}
      {[0, 1, 2].map((i) => {
        const a = pts[i % 3];
        const b = pts[(i + 1) % 3];
        const color = highlightedSides.has(i) ? SIDE_COLORS[i] : '#666';
        const sw = highlightedSides.has(i) ? 3 : 1.5;
        return (
          <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]}
            stroke={color} strokeWidth={sw} />
        );
      })}
      {/* Side tick marks for highlighted sides */}
      {[0, 1, 2].map((i) => {
        if (!highlightedSides.has(i)) return null;
        const [mx, my] = sideMidpoint(pts, i);
        const a = pts[i % 3];
        const b = pts[(i + 1) % 3];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (len === 0) return null;
        const nx = -(b[1] - a[1]) / len * 6;
        const ny = (b[0] - a[0]) / len * 6;
        return (
          <line key={`tick-${i}`}
            x1={mx + nx} y1={my + ny} x2={mx - nx} y2={my - ny}
            stroke={SIDE_COLORS[i]} strokeWidth={2} />
        );
      })}
      {/* Angle arcs for highlighted angles */}
      {[0, 1, 2].map((i) => {
        if (!highlightedAngles.has(i)) return null;
        const vertex = pts[i];
        return (
          <circle key={`ang-${i}`}
            cx={vertex[0]} cy={vertex[1]} r={12}
            fill={ANGLE_COLORS[i]} fillOpacity={0.3}
            stroke={ANGLE_COLORS[i]} strokeWidth={2} />
        );
      })}
      {/* Vertex labels */}
      {pts.map(([x, y], i) => (
        <text key={i} x={x} y={y}
          dx={x < 100 ? -12 : 10} dy={y < 80 ? -8 : 14}
          fontSize="12" fill="#333" fontWeight="bold">
          {label}{VERTEX_LABELS[i]}
        </text>
      ))}
    </g>
  );
}

export function TriangleCongruence({ mode, t1, t2 }: Props) {
  const [step, setStep] = useState(-1); // -1 = not started; 0..n-1 = steps; n = done
  const steps = MODE_STEPS[mode] ?? MODE_STEPS.SSS;
  const totalSteps = steps.length;
  const done = step >= totalSteps;

  // Collect all highlighted elements up to current step
  const highlightedT1Sides = new Set<number>();
  const highlightedT1Angles = new Set<number>();
  const highlightedT2Sides = new Set<number>();
  const highlightedT2Angles = new Set<number>();

  for (let s = 0; s <= step && s < totalSteps; s++) {
    for (const el of steps[s]) {
      if (el.triangle === 1) {
        if (el.kind === 'side') highlightedT1Sides.add(el.idx);
        else highlightedT1Angles.add(el.idx);
      } else {
        if (el.kind === 'side') highlightedT2Sides.add(el.idx);
        else highlightedT2Angles.add(el.idx);
      }
    }
  }

  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (step >= totalSteps) { setPlaying(false); return; }
    const timer = setTimeout(() => setStep((s) => s + 1), 700);
    return () => clearTimeout(timer);
  }, [playing, step, totalSteps]);

  function play() {
    setStep(-1);
    setPlaying(true);
    setTimeout(() => setStep(0), 0);
  }
  function reset() {
    setPlaying(false);
    setStep(-1);
  }

  return (
    <div className="widget" data-testid="triangle-congruence">
      <svg viewBox="0 0 360 200" role="img" aria-label={`三角形全等判定 ${mode}`}>
        {/* Left triangle */}
        <polygon points={ptsToStr(t1 as [number, number][])} fill="#e3f2fd" stroke="#666" strokeWidth={1.5} />
        <TriangleSVG pts={t1 as [number, number][]} label="" highlightedSides={highlightedT1Sides} highlightedAngles={highlightedT1Angles} />

        {/* Right triangle */}
        <polygon points={ptsToStr(t2 as [number, number][])} fill="#e8f5e9" stroke="#666" strokeWidth={1.5} />
        <TriangleSVG pts={t2 as [number, number][]} label="'" highlightedSides={highlightedT2Sides} highlightedAngles={highlightedT2Angles} />

        {/* Congruence symbol when done */}
        {done && (
          <text x="180" y="185" textAnchor="middle" fontSize="14" fill="#2e7d32" fontWeight="bold"
            data-testid="congruence-result">
            △ABC ≅ △A'B'C' (by {mode})
          </text>
        )}
      </svg>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={play} data-testid="play-btn">▶ 逐步高亮</button>
        <button onClick={reset}>⟲ 重置</button>
      </div>

      {!done && step >= 0 && (
        <p style={{ textAlign: 'center', color: '#555' }}>
          步骤 {step + 1}/{totalSteps}：
          {steps[step][0].kind === 'side' ? `对应边 ${step + 1} 相等` : `对应角 ${step + 1} 相等`}
        </p>
      )}
      {done && <p style={{ textAlign: 'center', color: '#2e7d32', fontWeight: 'bold' }}>全等√ 条件已满足</p>}
    </div>
  );
}
