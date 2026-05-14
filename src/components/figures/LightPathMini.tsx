import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'lightPathMini' }>, 'type'>;

// SVG 200x150; center = (100,75); mirror/interface at y=90
const W = 200, H = 150;
const SURFACE_Y = 90;
const CX = 100;

// Convert angle from vertical (degrees) to dx,dy unit vector going down-right
function angleVec(deg: number): [number, number] {
  const r = (deg * Math.PI) / 180;
  return [Math.sin(r), Math.cos(r)];
}

export function LightPathMini({ mode, incidentAngle = 40 }: Props) {
  const angle = Math.max(5, Math.min(80, incidentAngle));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      data-testid="figure-lightPathMini"
      aria-label={`光路示意: ${mode}`}
      style={{ display: 'block', margin: '8px auto' }}
    >
      <defs>
        <marker id="light-arrow" markerWidth={7} markerHeight={7} refX={5} refY={3} orient="auto">
          <path d="M0,0 L0,6 L7,3 z" fill="#ffa000" />
        </marker>
        <marker id="normal-arrow" markerWidth={6} markerHeight={6} refX={4} refY={3} orient="auto">
          <path d="M0,0 L0,6 L6,3 z" fill="#90a4ae" />
        </marker>
      </defs>

      {mode === 'straight' && (
        <g data-testid="mode-straight">
          <line x1={10} y1={H / 2} x2={W - 20} y2={H / 2}
                stroke="#ffa000" strokeWidth={2.5} markerEnd="url(#light-arrow)" />
          <text x={W / 2} y={H / 2 - 8} textAnchor="middle" fontSize={11} fill="#5d4037">光线</text>
        </g>
      )}

      {mode === 'reflect' && (
        <g data-testid="mode-reflect">
          {/* mirror surface */}
          <line x1={20} y1={SURFACE_Y} x2={W - 20} y2={SURFACE_Y}
                stroke="#78909c" strokeWidth={2} />
          <text x={W - 18} y={SURFACE_Y - 4} fontSize={10} fill="#78909c" textAnchor="end">镜面</text>
          {/* normal line */}
          <line x1={CX} y1={SURFACE_Y - 40} x2={CX} y2={SURFACE_Y + 30}
                stroke="#b0bec5" strokeWidth={1} strokeDasharray="4 3" />
          <text x={CX + 4} y={SURFACE_Y - 42} fontSize={9} fill="#90a4ae">法线</text>
          {/* incident ray: from top-left to mirror center */}
          {(() => {
            const [ux, uy] = angleVec(angle);
            const len = 60;
            return (
              <line
                x1={CX - ux * len} y1={SURFACE_Y - uy * len}
                x2={CX} y2={SURFACE_Y}
                stroke="#ffa000" strokeWidth={2} markerEnd="url(#light-arrow)"
              />
            );
          })()}
          {/* reflected ray: symmetric about normal */}
          {(() => {
            const [ux, uy] = angleVec(angle);
            const len = 60;
            return (
              <line
                x1={CX} y1={SURFACE_Y}
                x2={CX + ux * len} y2={SURFACE_Y - uy * len}
                stroke="#ffcc02" strokeWidth={2} markerEnd="url(#light-arrow)"
              />
            );
          })()}
          <text x={CX - 38} y={SURFACE_Y - 30} fontSize={10} fill="#e65100">入射</text>
          <text x={CX + 12} y={SURFACE_Y - 30} fontSize={10} fill="#f57f17">反射</text>
        </g>
      )}

      {mode === 'refract' && (
        <g data-testid="mode-refract">
          {/* interface */}
          <line x1={20} y1={SURFACE_Y} x2={W - 20} y2={SURFACE_Y}
                stroke="#42a5f5" strokeWidth={2} />
          <text x={W - 18} y={SURFACE_Y - 4} fontSize={10} fill="#1565c0" textAnchor="end">界面</text>
          <text x={10} y={SURFACE_Y - 6} fontSize={9} fill="#546e7a">空气</text>
          <text x={10} y={SURFACE_Y + 16} fontSize={9} fill="#1565c0">水</text>
          {/* normal */}
          <line x1={CX} y1={SURFACE_Y - 40} x2={CX} y2={SURFACE_Y + 50}
                stroke="#b0bec5" strokeWidth={1} strokeDasharray="4 3" />
          {/* incident ray */}
          {(() => {
            const [ux, uy] = angleVec(angle);
            const len = 60;
            return (
              <line
                x1={CX - ux * len} y1={SURFACE_Y - uy * len}
                x2={CX} y2={SURFACE_Y}
                stroke="#ffa000" strokeWidth={2} markerEnd="url(#light-arrow)"
              />
            );
          })()}
          {/* refracted ray: bends toward normal (smaller angle) */}
          {(() => {
            const refractAngle = angle * 0.65; // closer to normal
            const [ux, uy] = angleVec(refractAngle);
            const len = 55;
            return (
              <line
                x1={CX} y1={SURFACE_Y}
                x2={CX + ux * len} y2={SURFACE_Y + uy * len}
                stroke="#29b6f6" strokeWidth={2} markerEnd="url(#light-arrow)"
              />
            );
          })()}
          <text x={CX - 38} y={SURFACE_Y - 28} fontSize={10} fill="#e65100">入射</text>
          <text x={CX + 10} y={SURFACE_Y + 50} fontSize={10} fill="#1565c0">折射</text>
        </g>
      )}
    </svg>
  );
}
