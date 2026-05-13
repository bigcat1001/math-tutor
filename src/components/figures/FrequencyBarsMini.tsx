import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'frequencyBarsMini' }>, 'type'>;

export function FrequencyBarsMini({ title, bars }: Props) {
  return (
    <div className="figure figure-frequency-bars-mini" data-testid="figure-frequencyBarsMini">
      <svg viewBox="0 0 420 190" role="img" aria-label={title}
           style={{ width: '100%', maxWidth: 420, height: 'auto', display: 'block', margin: '0 auto' }}>
        <text x="210" y="24" textAnchor="middle" fontSize="15" fontWeight="800" fill="#333">{title}</text>
        {bars.map((bar, i) => {
          const y = 52 + i * 54;
          const w = Math.max(6, (bar.value / bar.max) * 230);
          return (
            <g key={bar.label}>
              <text x="38" y={y + 18} textAnchor="start" fontSize="13" fontWeight="700" fill="#333">{bar.label}</text>
              <rect x="118" y={y} width="230" height="24" rx="12" fill="#f2f0e8" />
              <rect x="118" y={y} width={w} height="24" rx="12" fill={bar.color} />
              <text x="360" y={y + 17} fontSize="13" fontWeight="800" fill="#333">{bar.value}</text>
              {bar.note && <text x="118" y={y + 42} fontSize="11" fill="var(--muted)">{bar.note}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
