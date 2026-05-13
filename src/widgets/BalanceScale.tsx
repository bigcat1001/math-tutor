import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'balanceScale' }>, 'kind'>;

function formatSide(xs: number, num: number): string {
  const parts: string[] = [];
  if (xs > 0) parts.push(xs === 1 ? 'x' : `${xs}x`);
  if (num !== 0 || parts.length === 0) {
    if (parts.length > 0 && num > 0) parts.push(`+ ${num}`);
    else if (parts.length > 0 && num < 0) parts.push(`- ${-num}`);
    else parts.push(`${num}`);
  }
  return parts.join(' ');
}

export function BalanceScale({ initialLeftXs, initialLeftNum, initialRightXs, initialRightNum, ops }: Props) {
  const [leftXs, setLeftXs] = useState(initialLeftXs);
  const [leftNum, setLeftNum] = useState(initialLeftNum);
  const [rightXs, setRightXs] = useState(initialRightXs);
  const [rightNum, setRightNum] = useState(initialRightNum);

  const apply = (op: Props['ops'][number]) => {
    const delta = op.type === 'add' ? op.value : -op.value;
    setLeftNum(leftNum + delta);
    setRightNum(rightNum + delta);
  };
  const reset = () => {
    setLeftXs(initialLeftXs); setLeftNum(initialLeftNum);
    setRightXs(initialRightXs); setRightNum(initialRightNum);
  };

  const leftStr = formatSide(leftXs, leftNum);
  const rightStr = formatSide(rightXs, rightNum);

  return (
    <div className="widget balance-scale" data-testid="balance-scale" style={{ textAlign: 'center' }}>
      <p data-testid="balance-scale-eq" style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent)', margin: '6px 0 14px' }}>
        {leftStr} = {rightStr}
      </p>
      <svg viewBox="0 0 360 200" style={{ width: '100%', maxWidth: 360, height: 'auto', display: 'block', margin: '0 auto' }} role="img" aria-label="天平">
        {/* support */}
        <line x1="180" y1="40" x2="180" y2="160" stroke="#888" strokeWidth="3" />
        <polygon points="155,160 205,160 180,185" fill="#888" />
        {/* beam */}
        <line x1="60" y1="40" x2="300" y2="40" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
        {/* pans */}
        <line x1="60" y1="40" x2="60" y2="80" stroke="#888" />
        <line x1="300" y1="40" x2="300" y2="80" stroke="#888" />
        <rect x="20" y="80" width="80" height="44" fill="#f6f4ed" stroke="var(--line)" rx="6" />
        <rect x="260" y="80" width="80" height="44" fill="#f6f4ed" stroke="var(--line)" rx="6" />
        {/* left items */}
        <text x="60" y="106" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--accent)">{leftStr}</text>
        <text x="300" y="106" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--accent)">{rightStr}</text>
      </svg>
      <div className="balance-ops" style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 10 }}>
        {ops.map((op, i) => (
          <button key={i} onClick={() => apply(op)}>{op.label}</button>
        ))}
        <button onClick={reset}>⟲ 重置</button>
      </div>
    </div>
  );
}
