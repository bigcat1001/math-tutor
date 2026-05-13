import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'quadraticSolver' }>, 'kind'>;

const METHOD_LABELS: Record<Props['method'], string> = {
  directSquareRoot: '直接开平方法',
  completeSquare: '配方法',
  formula: '求根公式法',
  factoring: '因式分解法',
};

export function QuadraticSolver({ equation, method, steps, roots }: Props) {
  const [shown, setShown] = useState(0);
  const allShown = shown >= steps.length;

  return (
    <div data-testid="quadratic-solver" style={{ padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
      {/* 方程 + 方法标签 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
        <div style={{
          fontSize: 20,
          fontFamily: 'serif',
          fontWeight: 'bold',
          padding: '8px 16px',
          background: '#e8f0ff',
          borderRadius: 6,
        }}>
          {equation}
        </div>
        <span style={{
          fontSize: 13,
          padding: '4px 10px',
          background: '#fff3cd',
          border: '1px solid #f5c518',
          borderRadius: 12,
          color: '#856404',
        }}>
          {METHOD_LABELS[method]}
        </span>
      </div>

      {/* 求解步骤 */}
      {shown > 0 && (
        <div style={{ position: 'relative', paddingLeft: 24 }}>
          <div style={{
            position: 'absolute',
            left: 10,
            top: 0,
            bottom: 0,
            width: 2,
            background: '#bbb',
          }} />
          {steps.slice(0, shown).map((s, i) => (
            <div
              key={i}
              data-testid={`step-${i}`}
              style={{
                background: 'var(--card, #fff)',
                border: '1px solid #ddd',
                borderRadius: 8,
                padding: '10px 14px',
                marginBottom: 8,
              }}
            >
              <div style={{ fontSize: 17, fontFamily: 'serif', fontWeight: 600, color: '#333' }}>
                {s.equation}
              </div>
              {s.note && (
                <div style={{ fontSize: 13, color: '#888', marginTop: 3 }}>{s.note}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 根 */}
      {allShown && (
        <div
          data-testid="roots"
          style={{
            marginTop: 8,
            padding: '12px 20px',
            background: '#e8f8e8',
            border: '2px solid #0a8',
            borderRadius: 6,
            textAlign: 'center',
            fontFamily: 'serif',
            fontSize: 20,
            fontWeight: 'bold',
            color: '#0a8',
          }}
        >
          {roots}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
        <button
          onClick={() => setShown(Math.min(steps.length, shown + 1))}
          disabled={allShown}
        >
          ▶ 求解
        </button>
        <button onClick={() => setShown(0)} disabled={shown === 0}>⟲</button>
      </div>
    </div>
  );
}
