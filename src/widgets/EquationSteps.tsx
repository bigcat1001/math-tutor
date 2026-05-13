import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'equationSteps' }>, 'kind'>;

export function EquationSteps({ steps }: Props) {
  const [shown, setShown] = useState(1);
  const allShown = shown >= steps.length;
  return (
    <div className="widget equation-steps" data-testid="equation-steps">
      <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {steps.slice(0, shown).map((s, i) => (
          <li key={i} style={{
            background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10,
            padding: '12px 16px', margin: '8px 0',
            animation: 'eqstep-slide 240ms ease-out',
          }}>
            <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'monospace', color: 'var(--ink)' }}>
              {s.equation}
            </div>
            {s.note && <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{s.note}</div>}
          </li>
        ))}
      </ol>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 12 }}>
        <button onClick={() => setShown(Math.min(steps.length, shown + 1))} disabled={allShown}>下一步 →</button>
        <button onClick={() => setShown(1)} disabled={shown === 1}>⟲ 重头</button>
      </div>
      {allShown && (
        <p style={{ textAlign: 'center', color: 'var(--accent)', fontWeight: 700, marginTop: 6 }}>✓ 完成!</p>
      )}
    </div>
  );
}
