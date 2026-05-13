import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'longDivision' }>, 'kind'>;

type Step = { digit: number; remainder: number };

function computeSteps(dividend: number, divisor: number, maxDigits: number): { steps: Step[]; loopStart: number | null } {
  const steps: Step[] = [];
  const seenRemainders = new Map<number, number>(); // remainder → step index
  let remainder = dividend;
  let loopStart: number | null = null;

  // 整数部分(我们的题型都是单个整数 < 除数,所以直接进小数部分)
  if (dividend >= divisor) {
    const intPart = Math.floor(dividend / divisor);
    steps.push({ digit: intPart, remainder: dividend - intPart * divisor });
    remainder = dividend - intPart * divisor;
  } else {
    steps.push({ digit: 0, remainder: dividend });
  }

  for (let i = 0; i < maxDigits; i++) {
    if (remainder === 0) break;
    if (seenRemainders.has(remainder) && loopStart === null) {
      loopStart = seenRemainders.get(remainder)!;
      break;
    }
    seenRemainders.set(remainder, steps.length);
    remainder *= 10;
    const digit = Math.floor(remainder / divisor);
    remainder -= digit * divisor;
    steps.push({ digit, remainder });
  }
  return { steps, loopStart };
}

export function LongDivision({ dividend, divisor, maxDigits }: Props) {
  const { steps, loopStart } = computeSteps(dividend, divisor, maxDigits);
  const [shown, setShown] = useState(1);

  // 拼成 quotient 字符串显示
  const visibleSteps = steps.slice(0, shown);
  const intPart = visibleSteps[0]?.digit ?? 0;
  const decimalDigits = visibleSteps.slice(1).map((s) => s.digit).join('');
  const quotientStr = shown === 1
    ? `${intPart}${visibleSteps.length > 1 ? '.' : '.'}`  // 总是有小数点
    : `${intPart}.${decimalDigits}`;

  // 检测当前展示是否触发了循环节
  const loopReached = loopStart !== null && shown > steps.length;

  return (
    <div className="widget long-division" data-testid="long-division" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 22, fontFamily: 'monospace', marginBottom: 12 }}>
        {dividend} ÷ {divisor} = <span data-testid="long-division-quotient" style={{ color: 'var(--accent)', fontWeight: 700 }}>{quotientStr}</span>
        {loopReached && '...'}
      </div>
      {/* 长除法图(简化版:只显示当前商 + 当前余数) */}
      <div style={{ fontFamily: 'monospace', color: 'var(--muted)', fontSize: 13 }}>
        {visibleSteps.map((s, i) => (
          <span key={i} style={{ marginRight: 8 }}>
            {i === 0 ? '整' : `第${i}位`}: 商 {s.digit} 余 {s.remainder}
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 12 }}>
        <button onClick={() => setShown((s) => Math.min(steps.length + 1, s + 1))} disabled={loopReached || shown > steps.length}>
          ▶ 下一位
        </button>
        <button onClick={() => setShown(1)} disabled={shown === 1}>⟲ 重头</button>
      </div>
      {loopReached && loopStart !== null && (
        <p style={{ color: 'var(--accent)', fontWeight: 700, marginTop: 10 }}>
          循环了!循环节是 "{steps.slice(loopStart + 1).map((s) => s.digit).join('') || '?'}"
        </p>
      )}
    </div>
  );
}
