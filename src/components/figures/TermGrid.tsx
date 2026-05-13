import type { FC } from 'react';

type Props = {
  rows: string[];
  cols: string[];
  cells: string[][];
};

export const TermGrid: FC<Props> = ({ rows, cols, cells }) => {
  const tdStyle: React.CSSProperties = {
    padding: '6px 12px',
    border: '1px solid #ccc',
    textAlign: 'center',
    fontFamily: 'serif',
    fontSize: 16,
  };
  const headerStyle: React.CSSProperties = {
    ...tdStyle,
    background: '#e8f0ff',
    fontWeight: 'bold',
  };

  return (
    <div data-testid="term-grid" style={{ overflowX: 'auto', margin: '8px auto' }}>
      <table style={{ borderCollapse: 'collapse', margin: '0 auto' }}>
        <thead>
          <tr>
            <th style={{ ...headerStyle, background: '#f5f5f5' }}>×</th>
            {cols.map((c, j) => (
              <th key={j} style={headerStyle}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td style={{ ...tdStyle, background: '#fff0e8', fontWeight: 'bold' }}>{r}</td>
              {(cells[i] ?? []).map((cell, j) => (
                <td
                  key={j}
                  data-testid={`tg-cell-${i}-${j}`}
                  style={tdStyle}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
