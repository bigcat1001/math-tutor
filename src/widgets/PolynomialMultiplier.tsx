import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'polynomialMultiplier' }>, 'kind'>;

export function PolynomialMultiplier({ left, right, cells }: Props) {
  const [expanded, setExpanded] = useState(false);

  const expandedResult = cells.flat().join(' + ');

  return (
    <div data-testid="polynomial-multiplier" style={{ padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
      {/* 原式展示 */}
      <div style={{ textAlign: 'center', fontSize: 20, fontFamily: 'serif', marginBottom: 16 }}>
        <span style={{ background: '#e8f0ff', padding: '4px 8px', borderRadius: 4 }}>
          ({left.join(' ')})
        </span>
        {' × '}
        <span style={{ background: '#fff0e8', padding: '4px 8px', borderRadius: 4 }}>
          ({right.join(' ')})
        </span>
      </div>

      {/* 网格 */}
      {expanded && (
        <div style={{ overflowX: 'auto', marginBottom: 16 }}>
          <table style={{ borderCollapse: 'collapse', margin: '0 auto' }}>
            <thead>
              <tr>
                <th style={{ padding: '6px 12px', border: '1px solid #ccc', background: '#f5f5f5' }}>×</th>
                {right.map((r, j) => (
                  <th key={j} style={{ padding: '6px 12px', border: '1px solid #ccc', background: '#fff0e8', fontFamily: 'serif' }}>
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {left.map((l, i) => (
                <tr key={i}>
                  <td style={{ padding: '6px 12px', border: '1px solid #ccc', background: '#e8f0ff', fontFamily: 'serif', fontWeight: 'bold' }}>
                    {l}
                  </td>
                  {(cells[i] ?? []).map((cell, j) => (
                    <td
                      key={j}
                      data-testid={`cell-${i}-${j}`}
                      style={{
                        padding: '8px 16px',
                        border: '1px solid #ccc',
                        textAlign: 'center',
                        fontFamily: 'serif',
                        fontSize: 18,
                        fontWeight: 'bold',
                        animation: 'poly-pop 0.35s ease-out',
                        animationDelay: `${(i * right.length + j) * 80}ms`,
                        animationFillMode: 'both',
                        background: '#fafff8',
                      }}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 展开后合并结果 */}
      {expanded && (
        <div style={{
          marginBottom: 16,
          padding: '10px 16px',
          background: '#e8f8e8',
          border: '2px solid #0a8',
          borderRadius: 6,
          textAlign: 'center',
          fontFamily: 'serif',
          fontSize: 18,
          color: '#0a8',
          fontWeight: 'bold',
        }}>
          {expandedResult}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button onClick={() => setExpanded(true)} disabled={expanded}>▶ 展开</button>
        <button onClick={() => setExpanded(false)}>⟲</button>
      </div>

      <style>{`
        @keyframes poly-pop {
          from { transform: scale(0.5); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
