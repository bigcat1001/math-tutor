import type { FC } from 'react';

type Props = {
  total: number;
  parts: { label: string; value: number; color: string }[];
};

export const PercentBar: FC<Props> = ({ total, parts }) => {
  return (
    <div data-testid="percent-bar" style={{ margin: '8px auto', maxWidth: 320 }}>
      <div style={{ display: 'flex', width: '100%', height: 36, borderRadius: 4, overflow: 'hidden' }}>
        {parts.map((p, i) => (
          <div
            key={i}
            style={{
              width: `${(p.value / total) * 100}%`,
              backgroundColor: p.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ color: '#fff', fontSize: 13, fontWeight: 'bold', textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}>
              {`${((p.value / total) * 100).toFixed(0)}%`}
            </span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', width: '100%', marginTop: 4 }}>
        {parts.map((p, i) => (
          <div
            key={i}
            style={{
              width: `${(p.value / total) * 100}%`,
              textAlign: 'center',
              fontSize: 12,
              color: '#444',
            }}
          >
            {p.label}
          </div>
        ))}
      </div>
    </div>
  );
};
