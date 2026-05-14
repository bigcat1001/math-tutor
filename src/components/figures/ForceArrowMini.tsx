import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'forceArrowMini' }>, 'type'>;

// SVG 200x150, object centered at (100, 75)
const CX = 100, CY = 75;
const SCALE = 40; // px per unit

export function ForceArrowMini({ arrows, objectLabel }: Props) {
  return (
    <svg
      viewBox="0 0 200 150"
      width={200}
      height={150}
      data-testid="figure-forceArrowMini"
      aria-label="力的箭头示意图"
      style={{ display: 'block', margin: '8px auto' }}
    >
      <defs>
        {/* one marker per color — we'll inline a default */}
        <marker id="arr-default" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
          <path d="M0,0 L0,6 L8,3 z" fill="#e53935" />
        </marker>
        {arrows.map((a, i) => {
          const color = a.color ?? '#e53935';
          return (
            <marker key={i} id={`arr-${i}`} markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
              <path d="M0,0 L0,6 L8,3 z" fill={color} />
            </marker>
          );
        })}
      </defs>

      {/* central object */}
      <rect x={CX - 18} y={CY - 18} width={36} height={36}
            rx={6} fill="#e3f2fd" stroke="#1565c0" strokeWidth={1.5} />
      <text x={CX} y={CY + 5} textAnchor="middle" fontSize={18}>
        {objectLabel ?? '🪨'}
      </text>

      {/* arrows */}
      {arrows.map((a, i) => {
        const color = a.color ?? '#e53935';
        const ex = CX + a.dx * SCALE;
        const ey = CY + a.dy * SCALE;
        // shorten line end so arrowhead sits nicely
        const len = Math.sqrt(a.dx * a.dx + a.dy * a.dy) * SCALE;
        const ux = len > 0 ? a.dx * SCALE / len : 0;
        const uy = len > 0 ? a.dy * SCALE / len : 0;
        const lx = ex - ux * 8;
        const ly = ey - uy * 8;
        return (
          <g key={i}>
            <line
              x1={CX + ux * 22} y1={CY + uy * 22}
              x2={lx} y2={ly}
              stroke={color} strokeWidth={2.5}
              markerEnd={`url(#arr-${i})`}
            />
            <text
              x={ex + ux * 8}
              y={ey + uy * 8 + 4}
              textAnchor="middle"
              fontSize={11}
              fill={color}
              fontWeight={700}
              data-testid={`force-label-${i}`}
            >
              {a.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
