import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'moneyLedger' }>, 'kind'>;

export function MoneyLedger({ start, actions }: Props) {
  const [balance, setBalance] = useState(start);
  const [log, setLog] = useState<string[]>([]);
  const negative = balance < 0;
  return (
    <div className="widget money-ledger">
      <div className={`balance${negative ? ' negative' : ''}`} data-testid="balance">
        现在你有：¥{balance}
      </div>
      <div className="actions">
        {actions.map((a, i) => (
          <button key={i} onClick={() => { setBalance((b) => b + a.delta); setLog((l) => [...l, a.label]); }}>
            {a.label}
          </button>
        ))}
        <button className="reset" onClick={() => { setBalance(start); setLog([]); }}>重置</button>
      </div>
      {log.length > 0 && (
        <ul className="log">{log.map((line, i) => <li key={i}>{line}</li>)}</ul>
      )}
    </div>
  );
}
