import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'factoringTree' }>, 'kind'>;

export function FactoringTree({ original, steps, result }: Props) {
  const [shown, setShown] = useState(0);
  const allShown = shown >= steps.length;

  return (
    <div data-testid="factoring-tree" style={{ padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
      {/* 原式 */}
      <div style={{
        textAlign: 'center',
        fontSize: 20,
        fontFamily: 'serif',
        fontWeight: 'bold',
        padding: '8px 16px',
        background: '#e8f0ff',
        borderRadius: 6,
        marginBottom: 12,
      }}>
        {original}
      </div>

      {/* 分解步骤 */}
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
                animation: 'ft-slide 240ms ease-out',
              }}
            >
              <div style={{ fontSize: 17, fontFamily: 'serif', fontWeight: 600, color: '#333' }}>
                {s.expression}
              </div>
              {s.note && (
                <div style={{ fontSize: 13, color: '#888', marginTop: 3 }}>{s.note}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 最终结果 */}
      {allShown && (
        <div
          data-testid="factoring-result"
          style={{
            marginTop: 8,
            padding: '12px 20px',
            background: '#e8f8e8',
            border: '2px solid #0a8',
            borderRadius: 6,
            textAlign: 'center',
            fontFamily: 'serif',
            fontSize: 22,
            fontWeight: 'bold',
            color: '#0a8',
            animation: 'ft-pop 0.4s ease-out',
          }}
        >
          = {result}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
        <button
          onClick={() => setShown(Math.min(steps.length, shown + 1))}
          disabled={allShown}
        >
          ▶ 下一步
        </button>
        <button onClick={() => setShown(0)} disabled={shown === 0}>⟲</button>
      </div>

      <style>{`
        @keyframes ft-slide {
          from { transform: translateX(-12px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes ft-pop {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
