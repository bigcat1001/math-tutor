import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'altitudeMini' }>, 'type'>;
type Item = Props['items'][number];

const W = 360, H = 180, SEA_Y = 90;
const PEAK_TOP = 28;
const BASIN_BOTTOM = H - 28;

export function AltitudeMini({ items, seaLevelLabel = '海平面(0)' }: Props) {
  const peaks: Item[]  = items.filter((it) => it.shape === 'peak'  || (it.shape !== 'basin' && it.value > 0));
  const basins: Item[] = items.filter((it) => it.shape === 'basin' || (it.shape !== 'peak'  && it.value < 0));

  return (
    <div className="figure figure-altitude-mini" data-testid="figure-altitudeMini">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="海拔高度示意"
           style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }}>
        {/* 海平面 */}
        <line x1={20} y1={SEA_Y} x2={W - 20} y2={SEA_Y} stroke="#3b7fb8" strokeWidth="2" strokeDasharray="6,3" />
        <text x={W - 24} y={SEA_Y - 6} textAnchor="end" fontSize="11" fill="#3b7fb8" fontWeight="700">{seaLevelLabel}</text>
        {/* peaks(山尖向上) */}
        {peaks.map((it, i) => {
          const cx = 90 + i * 120;
          return (
            <g key={`p${i}`}>
              <polygon points={`${cx - 32},${SEA_Y} ${cx + 32},${SEA_Y} ${cx},${PEAK_TOP}`}
                       fill="rgba(47,125,79,0.18)" stroke="var(--accent)" strokeWidth="1.5" />
              <text x={cx} y={PEAK_TOP - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent)">+{it.value}</text>
              <text x={cx} y={SEA_Y + 16} textAnchor="middle" fontSize="11" fill="var(--muted)">{it.label}</text>
            </g>
          );
        })}
        {/* basins(V 形向下) */}
        {basins.map((it, i) => {
          const cx = W - 90 - i * 120;
          return (
            <g key={`b${i}`}>
              <polygon points={`${cx - 34},${SEA_Y} ${cx + 34},${SEA_Y} ${cx + 16},${BASIN_BOTTOM} ${cx - 16},${BASIN_BOTTOM}`}
                       fill="rgba(192,57,43,0.16)" stroke="var(--warn)" strokeWidth="1.5" />
              <text x={cx} y={BASIN_BOTTOM + 14} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--warn)">{it.value}</text>
              <text x={cx} y={SEA_Y - 6} textAnchor="middle" fontSize="11" fill="var(--muted)">{it.label}</text>
            </g>
          );
        })}
        <text x={W / 2} y={H - 4} textAnchor="middle" fontSize="9" fill="var(--muted)" fontStyle="italic">(示意,不按比例)</text>
      </svg>
    </div>
  );
}
