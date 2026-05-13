import type { ExplainBlock } from '../lib/types';

export function ExplainSection({ blocks }: { blocks: ExplainBlock[] }) {
  return (
    <section className="section explain">
      <h3>我们来弄明白</h3>
      {blocks.map((b, i) => {
        if (b.type === 'p') return <p key={i} style={{ whiteSpace: 'pre-line' }}>{b.text}</p>;
        if (b.type === 'callout') return <div key={i} className="callout" style={{ whiteSpace: 'pre-line' }}>{b.text}</div>;
        if (b.type === 'table') return (
          <table key={i}>
            <thead><tr>{b.headers.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
            <tbody>{b.rows.map((row, j) => <tr key={j}>{row.map((cell, k) => <td key={k}>{cell}</td>)}</tr>)}</tbody>
          </table>
        );
        return null;
      })}
    </section>
  );
}
