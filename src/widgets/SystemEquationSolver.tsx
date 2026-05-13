import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'systemEquationSolver' }>, 'kind'>;

const METHOD_LABEL: Record<Props['method'], string> = {
  substitution: '代入消元法',
  elimination: '加减消元法',
};

export function SystemEquationSolver({ equations, method, steps }: Props) {
  const [shown, setShown] = useState(0);
  const allShown = shown >= steps.length;

  return (
    <div className="widget system-equation-solver" data-testid="system-equation-solver">
      {/* System display */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        background: 'var(--card, #f8f9fa)', border: '1px solid var(--line, #ddd)',
        borderRadius: 10, padding: '12px 16px', marginBottom: 12,
      }}>
        <span style={{ fontSize: 28, lineHeight: 1, color: '#888', marginRight: 2 }}>{'{' }</span>
        <div>
          <div style={{ fontFamily: 'monospace', fontSize: 16, marginBottom: 4 }}>{equations[0]}</div>
          <div style={{ fontFamily: 'monospace', fontSize: 16 }}>{equations[1]}</div>
        </div>
        <span style={{
          marginLeft: 'auto', fontSize: 11, color: '#888',
          background: '#eee', borderRadius: 6, padding: '2px 8px',
        }}>{METHOD_LABEL[method]}</span>
      </div>

      {/* Steps */}
      <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {steps.slice(0, shown).map((s, i) => (
          <li key={i} style={{
            background: 'var(--card, #f8f9fa)', border: '1px solid var(--line, #ddd)',
            borderRadius: 10, padding: '10px 14px', margin: '6px 0',
            animation: 'eqstep-slide 240ms ease-out',
          }}>
            <div style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 700, color: 'var(--ink, #333)' }}>
              {s.equation}
            </div>
            {s.note && (
              <div style={{ fontSize: 12, color: 'var(--muted, #888)', marginTop: 3 }}>{s.note}</div>
            )}
          </li>
        ))}
      </ol>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 12 }}>
        <button
          onClick={() => setShown(steps.length)}
          disabled={allShown}
        >
          ▶ 逐步求解
        </button>
        <button onClick={() => setShown(0)}>⟲</button>
      </div>

      {allShown && (
        <p style={{ textAlign: 'center', color: 'var(--accent, #0a8)', fontWeight: 700, marginTop: 6 }}>
          ✓ 解方程组完成！
        </p>
      )}
    </div>
  );
}
