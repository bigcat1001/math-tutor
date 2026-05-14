import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'magneticLineMini' }>, 'type'>;

const W = 200, H = 150;
const CX = W / 2, CY = H / 2;

export function MagneticLineMini({ magnetType }: Props) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      data-testid="figure-magneticLineMini"
      aria-label={`磁场线示意: ${magnetType}`}
      style={{ display: 'block', margin: '8px auto' }}
    >
      <defs>
        <marker id="mag-arrow" markerWidth={6} markerHeight={6} refX={4} refY={3} orient="auto">
          <path d="M0,0 L0,6 L6,3 z" fill="#1565c0" />
        </marker>
      </defs>

      {magnetType === 'bar' && (
        <g data-testid="mag-bar">
          {/* bar magnet */}
          <rect x={CX - 30} y={CY - 12} width={30} height={24} rx={3} fill="#e53935" />
          <rect x={CX} y={CY - 12} width={30} height={24} rx={3} fill="#1565c0" />
          <text x={CX - 15} y={CY + 5} textAnchor="middle" fontSize={12} fill="#fff" fontWeight={700}>N</text>
          <text x={CX + 15} y={CY + 5} textAnchor="middle" fontSize={12} fill="#fff" fontWeight={700}>S</text>

          {/* 6 field lines: curves from N to S around the magnet */}
          {/* top 3 lines (arc above) */}
          {[20, 36, 52].map((ry, i) => (
            <path
              key={`top-${i}`}
              d={`M ${CX - 30},${CY} A ${ry + 10} ${ry} 0 0 1 ${CX + 30},${CY}`}
              fill="none" stroke="#1565c0" strokeWidth={1.2} markerEnd="url(#mag-arrow)"
              opacity={0.8}
            />
          ))}
          {/* bottom 3 lines (arc below) */}
          {[20, 36, 52].map((ry, i) => (
            <path
              key={`bot-${i}`}
              d={`M ${CX + 30},${CY} A ${ry + 10} ${ry} 0 0 1 ${CX - 30},${CY}`}
              fill="none" stroke="#1565c0" strokeWidth={1.2} markerEnd="url(#mag-arrow)"
              opacity={0.8}
            />
          ))}
          <text x={CX} y={H - 4} textAnchor="middle" fontSize={10} fill="#546e7a">条形磁铁磁场</text>
        </g>
      )}

      {magnetType === 'currentWire' && (
        <g data-testid="mag-current-wire">
          {/* vertical wire in center */}
          <line x1={CX} y1={10} x2={CX} y2={H - 10} stroke="#e65100" strokeWidth={4} strokeLinecap="round" />
          {/* current direction arrow */}
          <text x={CX + 6} y={22} fontSize={10} fill="#e65100">↑ 电流</text>
          {/* 3 concentric circles */}
          {[25, 45, 65].map((r, i) => (
            <circle
              key={i}
              cx={CX}
              cy={CY}
              r={r}
              fill="none"
              stroke="#1565c0"
              strokeWidth={1.5}
              strokeDasharray={i === 2 ? '5 3' : undefined}
              opacity={0.75}
            />
          ))}
          {/* arrow marks on outermost circle to show direction */}
          <path d={`M ${CX + 65},${CY - 4} L ${CX + 65},${CY + 4} L ${CX + 70},${CY} z`}
                fill="#1565c0" opacity={0.75} />
          <text x={CX} y={H - 4} textAnchor="middle" fontSize={10} fill="#546e7a">通电导线磁场</text>
        </g>
      )}
    </svg>
  );
}
