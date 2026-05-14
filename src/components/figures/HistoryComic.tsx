import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'historyComic' }>, 'type'>;
type Panel = Props['panels'][number];

const sceneColor: Record<Panel['scene'], string> = {
  trade: '#d96f32',
  land: '#2f7d4f',
  decimal: '#3b7fb8',
  balance: '#8e5ea2',
  chance: '#c0392b',
};

function SceneIcon({ scene, x, y, color }: { scene: Panel['scene']; x: number; y: number; color: string }) {
  if (scene === 'land') {
    return (
      <g>
        <path d={`M${x - 34} ${y + 20} L${x + 34} ${y + 20} L${x + 24} ${y - 16} L${x - 24} ${y - 8} Z`} fill="rgba(47,125,79,0.16)" stroke={color} strokeWidth="2" />
        <line x1={x - 8} y1={y - 10} x2={x + 8} y2={y + 20} stroke={color} strokeDasharray="4 3" />
        <text x={x} y={y + 38} textAnchor="middle" fontSize="11" fill="#555">测量和画图</text>
      </g>
    );
  }
  if (scene === 'balance') {
    return (
      <g>
        <line x1={x} y1={y - 22} x2={x} y2={y + 18} stroke={color} strokeWidth="3" />
        <line x1={x - 42} y1={y - 10} x2={x + 42} y2={y - 10} stroke={color} strokeWidth="3" />
        <path d={`M${x - 42} ${y - 10} L${x - 55} ${y + 16} L${x - 29} ${y + 16} Z`} fill="rgba(142,94,162,0.16)" stroke={color} />
        <path d={`M${x + 42} ${y - 10} L${x + 29} ${y + 16} L${x + 55} ${y + 16} Z`} fill="rgba(142,94,162,0.16)" stroke={color} />
        <text x={x} y={y + 38} textAnchor="middle" fontSize="11" fill="#555">保持平衡</text>
      </g>
    );
  }
  if (scene === 'chance') {
    return (
      <g>
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <rect key={n} x={x - 42 + (n % 3) * 32} y={y - 24 + Math.floor(n / 3) * 32} width="24" height="24" rx="5" fill="#fff" stroke={color} strokeWidth="2" />
        ))}
        <circle cx={x - 34} cy={y - 16} r="2" fill={color} />
        <circle cx={x - 2} cy={y - 16} r="2" fill={color} />
        <circle cx={x + 30} cy={y - 16} r="2" fill={color} />
        <text x={x} y={y + 38} textAnchor="middle" fontSize="11" fill="#555">公平和数据</text>
      </g>
    );
  }
  if (scene === 'decimal') {
    return (
      <g>
        <rect x={x - 52} y={y - 20} width="104" height="42" rx="8" fill="rgba(59,127,184,0.12)" stroke={color} strokeWidth="2" />
        <text x={x} y={y - 2} textAnchor="middle" fontSize="16" fontWeight="800" fill={color}>3.75</text>
        <path d={`M${x - 18} ${y + 8} C${x - 6} ${y + 20}, ${x + 8} ${y + 20}, ${x + 20} ${y + 8}`} fill="none" stroke={color} strokeWidth="2" />
        <text x={x} y={y + 40} textAnchor="middle" fontSize="11" fill="#555">数位和计算</text>
      </g>
    );
  }
  return (
    <g>
      <rect x={x - 54} y={y - 24} width="108" height="48" rx="8" fill="rgba(217,111,50,0.12)" stroke={color} strokeWidth="2" />
      <text x={x - 28} y={y + 4} textAnchor="middle" fontSize="18" fontWeight="800" fill={color}>收</text>
      <line x1={x} y1={y - 16} x2={x} y2={y + 16} stroke="#d8c3ad" strokeWidth="2" />
      <text x={x + 28} y={y + 4} textAnchor="middle" fontSize="18" fontWeight="800" fill={color}>欠</text>
      <text x={x} y={y + 40} textAnchor="middle" fontSize="11" fill="#555">账本和规则</text>
    </g>
  );
}

export function HistoryComic({ title, time, problem, mathIdea, panels }: Props) {
  return (
    <div className="history-comic" data-testid="figure-historyComic">
      <div className="history-comic__head">
        <span className="history-comic__tag">数学史小漫画</span>
        <strong>{title}</strong>
        <span>{time}</span>
      </div>
      <div className="history-comic__setup">
        <div><b>他们遇到的问题:</b> {problem}</div>
        <div><b>数学帮了什么忙:</b> {mathIdea}</div>
      </div>
      <div className="history-comic__panels">
        {panels.map((panel, i) => {
          const color = sceneColor[panel.scene];
          return (
            <article className="history-comic__panel" key={`${panel.caption}-${i}`}>
              <svg viewBox="0 0 220 150" role="img" aria-label={panel.caption}>
                <rect x="8" y="8" width="204" height="134" rx="10" fill="#fff" stroke="#dedbd2" />
                <circle cx="42" cy="46" r="16" fill="#f4d0a6" stroke="#b88552" />
                <path d="M28 82 C34 62, 50 62, 56 82" fill="none" stroke="#7a5738" strokeWidth="5" strokeLinecap="round" />
                <path d="M70 28 H178 Q192 28 192 42 V62 Q192 76 178 76 H122 L110 88 L112 76 H70 Q56 76 56 62 V42 Q56 28 70 28Z" fill="#fbfaf6" stroke="#d8cfc2" />
                <foreignObject x="68" y="34" width="112" height="38">
                  <div style={{ fontSize: 12, lineHeight: 1.25, color: '#333' }}>{panel.speech}</div>
                </foreignObject>
                <SceneIcon scene={panel.scene} x={128} y={100} color={color} />
              </svg>
              <p>{panel.caption}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
