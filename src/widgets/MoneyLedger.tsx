import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';
import { useAnimatedNumber } from '../lib/useAnimatedNumber';

type Props = Omit<Extract<WidgetSpec, { kind: 'moneyLedger' }>, 'kind'>;

export function MoneyLedger({ start, actions }: Props) {
  const [balance, setBalance] = useState(start);
  const [log, setLog] = useState<string[]>([]);
  const animated = useAnimatedNumber(balance, 400);
  const negative = balance < 0; // 颜色基于真实余额,数字基于动画值
  return (
    <div className="widget money-ledger">
      <div className={`balance${negative ? ' negative' : ''}`} data-testid="balance">
        现在你有:¥{Math.round(animated)}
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
