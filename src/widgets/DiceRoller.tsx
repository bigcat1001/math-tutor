import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'diceRoller' }>, 'kind'> & {
  _random?: () => number;
};

export function DiceRoller({ faces, _random = Math.random }: Props) {
  const [counts, setCounts] = useState<number[]>(() => Array(faces).fill(0));
  const [lastRoll, setLastRoll] = useState<number | null>(null);

  const rollN = (n: number) => {
    const next = counts.slice();
    let last = lastRoll;
    for (let i = 0; i < n; i++) {
      const v = Math.floor(_random() * faces);
      next[v] = next[v] + 1;
      last = v + 1;
    }
    setCounts(next);
    setLastRoll(last);
  };
  const reset = () => { setCounts(Array(faces).fill(0)); setLastRoll(null); };

  const total = counts.reduce((s, x) => s + x, 0);
  const maxCount = Math.max(1, ...counts);

  return (
    <div className="widget dice-roller" data-testid="dice-roller" style={{ textAlign: 'center' }}>
      <div style={{
        width: 90, height: 90, margin: '8px auto',
        background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: 14,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 44, fontWeight: 800, color: 'var(--accent)',
      }}>
        {lastRoll ?? '?'}
      </div>
      <p>已投 <span data-testid="dice-total" style={{ fontWeight: 700, color: 'var(--accent)' }}>{total}</span> 次</p>
      {total > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, margin: '8px auto', fontSize: 13, maxWidth: 280, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {counts.map((c, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 24 }}>{i + 1}:</span>
              <span style={{ flex: 1, background: 'var(--line)', height: 10, borderRadius: 5, position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, background: 'var(--accent)', borderRadius: 5, width: `${(c / maxCount) * 100}%` }} />
              </span>
              <span data-testid={`dice-count-${i + 1}`} style={{ minWidth: 32, textAlign: 'right' }}>{c}</span>
            </li>
          ))}
        </ul>
      )}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button onClick={() => rollN(1)}>投 1 次</button>
        <button onClick={() => rollN(10)}>投 10 次</button>
        <button onClick={() => rollN(100)}>投 100 次</button>
        <button onClick={reset}>⟲ 重头</button>
      </div>
    </div>
  );
}
