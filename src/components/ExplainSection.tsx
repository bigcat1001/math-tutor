import type { ExplainBlock } from '../lib/types';
import { DirectionPair } from './figures/DirectionPair';
import { ThermometerMini } from './figures/ThermometerMini';
import { NumberLineMini } from './figures/NumberLineMini';
import { AltitudeMini } from './figures/AltitudeMini';

export function ExplainSection({ blocks }: { blocks: ExplainBlock[] }) {
  return (
    <section className="section explain">
      <h3>我们来弄明白</h3>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'p':
            return <p key={i} style={{ whiteSpace: 'pre-line' }}>{b.text}</p>;
          case 'callout':
            return <div key={i} className="callout" style={{ whiteSpace: 'pre-line' }}>{b.text}</div>;
          case 'table':
            return (
              <table key={i}>
                <thead><tr>{b.headers.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
                <tbody>{b.rows.map((row, j) => <tr key={j}>{row.map((cell, k) => <td key={k}>{cell}</td>)}</tr>)}</tbody>
              </table>
            );
          case 'directionPair':
            return <DirectionPair key={i} centerLabel={b.centerLabel} left={b.left} right={b.right} />;
          case 'thermometerMini':
            return <ThermometerMini key={i} min={b.min} max={b.max} aboveLabel={b.aboveLabel} belowLabel={b.belowLabel} zeroNote={b.zeroNote} />;
          case 'numberLineMini':
            return <NumberLineMini key={i} min={b.min} max={b.max} step={b.step} marks={b.marks} connectors={b.connectors} directionLabels={b.directionLabels} />;
          case 'altitudeMini':
            return <AltitudeMini key={i} items={b.items} seaLevelLabel={b.seaLevelLabel} />;
        }
      })}
    </section>
  );
}
