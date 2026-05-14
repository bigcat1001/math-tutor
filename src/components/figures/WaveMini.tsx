import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'waveMini' }>, 'type'>;

// SVG 240x80; sine wave drawn with cubic bezier segments
export function WaveMini({ frequency, amplitude, label, color = '#1976d2' }: Props) {
  const W = 240, H = 80;
  const cy = H / 2;
  const freq = Math.max(1, Math.min(3, frequency));
  const amp = Math.max(5, Math.min(30, amplitude));

  // Build a sine-like path using cubic beziers
  // Each full wave = 4 control segments; total waves = freq
  const segments = freq * 4;
  const segW = W / segments;

  let d = `M 0,${cy}`;
  for (let i = 0; i < segments; i++) {
    const x0 = i * segW;
    const x1 = x0 + segW;
    const phase = i % 4;
    // top peak at i%4==0, back at i%4==1, bottom at i%4==2, back at i%4==3
    let cp1y: number, cp2y: number, ey: number;
    if (phase === 0) {
      cp1y = cy - amp; cp2y = cy - amp; ey = cy;
    } else if (phase === 1) {
      cp1y = cy; cp2y = cy; ey = cy;
    } else if (phase === 2) {
      cp1y = cy + amp; cp2y = cy + amp; ey = cy;
    } else {
      cp1y = cy; cp2y = cy; ey = cy;
    }
    d += ` C ${x0 + segW * 0.33},${cp1y} ${x0 + segW * 0.67},${cp2y} ${x1},${ey}`;
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      data-testid="figure-waveMini"
      aria-label={label ? `波形: ${label}` : '波形示意图'}
      style={{ display: 'block', margin: '8px auto' }}
    >
      {/* center axis */}
      <line x1={0} y1={cy} x2={W} y2={cy} stroke="#ccc" strokeWidth={1} strokeDasharray="4 4" />
      {/* wave */}
      <path d={d} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      {/* label */}
      {label && (
        <text
          x={W - 6}
          y={16}
          textAnchor="end"
          fontSize={12}
          fontWeight={700}
          fill={color}
          data-testid="wave-label"
        >
          {label}
        </text>
      )}
    </svg>
  );
}
