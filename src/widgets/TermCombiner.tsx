import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'termCombiner' }>, 'kind'>;

export const TermCombiner: FC<Props> = ({ tokens, result }) => {
  const [phase, setPhase] = useState<'init' | 'combined'>('init');

  return (
    <div data-testid="term-combiner" style={{ padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
      <div style={{ minHeight: 60, display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
        {tokens.map((t, i) => (
          <div
            key={i}
            data-testid={`token-${i}`}
            style={{
              padding: '6px 12px',
              borderRadius: 4,
              background: t.color + '22',
              border: `1px solid ${t.color}`,
              color: t.color,
              fontFamily: 'serif',
              fontSize: 18,
              fontWeight: 'bold',
              opacity: phase === 'combined' ? 0.3 : 1,
              transform: phase === 'combined' ? 'translateY(-30px) scale(0.85)' : 'none',
              transition: 'opacity 0.7s ease-out, transform 0.7s ease-out',
            }}
          >
            {t.display}
          </div>
        ))}
      </div>
      {phase === 'combined' && (
        <div
          data-testid="combined-result"
          style={{
            marginTop: 16,
            padding: '12px 20px',
            background: '#e8f8e8',
            border: '2px solid #0a8',
            borderRadius: 6,
            textAlign: 'center',
            fontFamily: 'serif',
            fontSize: 22,
            fontWeight: 'bold',
            color: '#0a8',
            animation: 'tc-pop 0.4s ease-out',
          }}
        >
          {result}
        </div>
      )}
      <div style={{ marginTop: 12, display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button
          onClick={() => setPhase('combined')}
          disabled={phase === 'combined'}
        >▶ 合并同类项</button>
        <button onClick={() => setPhase('init')}>⟲</button>
      </div>
      <style>{`@keyframes tc-pop { from { transform: scale(0.7); opacity: 0; } to { transform: scale(1); opacity: 1; } }`}</style>
    </div>
  );
};
