import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'decimalPointShifter' }>, 'kind'>;

function parseNum(s: string): number {
  return parseFloat(s);
}

function formatNum(n: number): string {
  // 用 toString 但避免科学记数法和多余的 0
  if (Number.isInteger(n)) return n.toString();
  // 用足够位数避免浮点误差,然后去掉末尾 0
  return parseFloat(n.toPrecision(12)).toString();
}

export function DecimalPointShifter({ initial, ops }: Props) {
  const [value, setValue] = useState(parseNum(initial));

  const apply = (op: Props['ops'][number]) => {
    switch (op.type) {
      case 'mult10':  setValue((v) => parseFloat((v * 10).toPrecision(12))); break;
      case 'div10':   setValue((v) => parseFloat((v / 10).toPrecision(12))); break;
      case 'mult100': setValue((v) => parseFloat((v * 100).toPrecision(12))); break;
      case 'div100':  setValue((v) => parseFloat((v / 100).toPrecision(12))); break;
      case 'reset':   setValue(parseNum(initial)); break;
    }
  };

  return (
    <div className="widget decimal-shifter" data-testid="decimal-shifter" style={{ textAlign: 'center' }}>
      <div data-testid="decimal-shifter-value"
        style={{
          fontSize: 48, fontWeight: 700, color: 'var(--accent)',
          fontFamily: 'monospace', padding: '20px 0',
          transition: 'all 300ms ease-out',
        }}>
        {formatNum(value)}
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        {ops.map((op, i) => (
          <button key={i} onClick={() => apply(op)}>{op.label}</button>
        ))}
      </div>
    </div>
  );
}
