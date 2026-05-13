import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'algebraTree' }>, 'kind'>;

export const AlgebraTree: FC<Props> = ({ expression, vars, steps }) => {
  const [varValues, setVarValues] = useState(() =>
    Object.fromEntries(vars.map(v => [v.name, v.value]))
  );
  const [shown, setShown] = useState(0);

  return (
    <div data-testid="algebra-tree" style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, background: '#fafafa' }}>
      <div data-testid="expression" style={{ fontSize: 28, fontFamily: 'serif', textAlign: 'center', marginBottom: 12 }}>
        {expression}
      </div>
      {vars.map(v => (
        <div key={v.name} style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
          <label htmlFor={`var-${v.name}`} style={{ fontWeight: 'bold' }}>{v.name} 的值</label>
          <input
            id={`var-${v.name}`}
            aria-label={`${v.name} 的值`}
            type="range"
            min={v.min}
            max={v.max}
            value={varValues[v.name]}
            onChange={e => setVarValues({ ...varValues, [v.name]: Number(e.target.value) })}
            style={{ flex: 1 }}
          />
          <span data-testid={`var-${v.name}-value`} style={{ minWidth: 28, textAlign: 'right', fontWeight: 'bold' }}>
            {varValues[v.name]}
          </span>
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <button onClick={() => setShown(steps.length)}>▶ 一步步算</button>
        <button onClick={() => setShown(0)}>⟲</button>
      </div>
      <div>
        {steps.slice(0, shown).map((s, i) => (
          <div
            key={i}
            data-testid={`step-${i}`}
            style={{
              padding: '6px 12px',
              margin: '4px 0',
              background: i === shown - 1 ? '#e8f8e8' : '#fff',
              borderLeft: `3px solid ${i === shown - 1 ? '#0a8' : '#ccc'}`,
              fontFamily: 'serif',
              fontSize: 16,
            }}
          >
            {s.note && <span style={{ color: '#666', fontSize: 13, marginRight: 8 }}>{s.note} →</span>}
            <strong>{s.result}</strong>
          </div>
        ))}
      </div>
    </div>
  );
};
