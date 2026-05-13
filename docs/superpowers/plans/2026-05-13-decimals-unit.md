# 小数乘除法单元实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development.

**Goal:** 加第 4 单元「小数乘除法」— 5 概念 + 2 新 widget(DecimalPointShifter 小数点移位 + LongDivision 长除法演示)。

**Architecture:** 沿用现有架构,WidgetSpec 扩 2 kind,2 个新 widget,5 个 concept 数据文件,加入 course。无 App 改动。

**Tech Stack:** React 19 + TS + Vitest 4。

**仓库根:** `/mnt/sda1/分析数据归档/08_数学课纲/`,master 分支。Spec `docs/superpowers/specs/2026-05-13-decimals-unit-design.md`。

---

## File Structure

| 文件 | 职责 | 新/改 |
|------|------|-------|
| `src/lib/types.ts` | WidgetSpec 加 `decimalPointShifter` + `longDivision` 2 kind | 改 |
| `src/widgets/DecimalPointShifter.tsx` + test | 小数点位移演示 | 新 |
| `src/widgets/LongDivision.tsx` + test | 长除法 + 循环节检测 | 新 |
| `src/widgets/Widget.tsx` + test | switch 加 2 case | 改 |
| `src/data/unit-decimals/index.ts` | Unit 装 5 concept | 新 |
| `src/data/unit-decimals/concept-1-decimal-times-int.ts` | 小数 × 整数 | 新 |
| `src/data/unit-decimals/concept-2-decimal-times-decimal.ts` | 小数 × 小数 | 新 |
| `src/data/unit-decimals/concept-3-product-quotient-changes.ts` | 积/商变化规律 | 新 |
| `src/data/unit-decimals/concept-4-decimal-division.ts` | 小数除法 | 新 |
| `src/data/unit-decimals/concept-5-repeating-decimal.ts` | 循环小数 | 新 |
| `src/data/index.ts` | 加 unitDecimals 到 units | 改 |

**12 个任务**。

---

## Task 1: WidgetSpec 加 decimalPointShifter + longDivision

- [ ] 在 `src/lib/types.ts` WidgetSpec 末尾追加:

```ts
  | { kind: 'decimalPointShifter';
      initial: string;
      ops: { label: string; type: 'mult10' | 'div10' | 'mult100' | 'div100' | 'reset' }[];
    }
  | { kind: 'longDivision';
      dividend: number;
      divisor: number;
      maxDigits: number;
    };
```

- [ ] `npx tsc -b && npm run test:ci && npm run build` pass.
- [ ] Commit `feat(types): add decimalPointShifter + longDivision kinds`.

---

## Task 2: unit-decimals 骨架 + 加入 course

- [ ] Create `src/data/unit-decimals/index.ts`:
```ts
import type { Unit } from '../../lib/types';
export const unitDecimals: Unit = {
  id: 'decimals',
  title: '小数乘除法',
  intro: '小数到处都有 — 上海地铁票价 4.5 元、苹果一斤 6.8 元、跑步用了 12.5 秒。学过小数加减法之后,这单元学小数怎么乘、怎么除,还有一个全新的概念 — 1÷3 算出来的"循环小数"。',
  concepts: [],
};
```
- [ ] Modify `src/data/index.ts`: add `import { unitDecimals } from './unit-decimals';` + append to `course.units`.
- [ ] tsc + tests + build pass.
- [ ] Commit `feat(data): add empty unitDecimals to course`.

---

## Task 3: DecimalPointShifter widget(TDD)

- [ ] Write `src/widgets/DecimalPointShifter.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DecimalPointShifter } from './DecimalPointShifter';

const props = {
  initial: '0.7',
  ops: [
    { label: '×10', type: 'mult10' as const },
    { label: '÷10', type: 'div10' as const },
    { label: '复位', type: 'reset' as const },
  ],
};

test('显示初始值', () => {
  render(<DecimalPointShifter {...props} />);
  expect(screen.getByTestId('decimal-shifter-value')).toHaveTextContent('0.7');
});

test('点 ×10 → 7', async () => {
  render(<DecimalPointShifter {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '×10' }));
  expect(screen.getByTestId('decimal-shifter-value')).toHaveTextContent('7');
});

test('点 ×10 两次 → 70', async () => {
  render(<DecimalPointShifter {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '×10' }));
  await userEvent.click(screen.getByRole('button', { name: '×10' }));
  expect(screen.getByTestId('decimal-shifter-value')).toHaveTextContent('70');
});

test('点 ÷10 → 0.07', async () => {
  render(<DecimalPointShifter {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '÷10' }));
  expect(screen.getByTestId('decimal-shifter-value')).toHaveTextContent('0.07');
});

test('复位回到初始', async () => {
  render(<DecimalPointShifter {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '×10' }));
  await userEvent.click(screen.getByRole('button', { name: '复位' }));
  expect(screen.getByTestId('decimal-shifter-value')).toHaveTextContent('0.7');
});

test('data-testid="decimal-shifter"', () => {
  render(<DecimalPointShifter {...props} />);
  expect(screen.getByTestId('decimal-shifter')).toBeInTheDocument();
});
```

- [ ] Run → red.

- [ ] Write `src/widgets/DecimalPointShifter.tsx`:

```tsx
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
```

- [ ] Run → 6 pass.

- [ ] `npm run test:ci && npm run build` pass.

- [ ] Commit `feat(widgets): add DecimalPointShifter (decimal point migration)`.

---

## Task 4: Wire DecimalPointShifter

- [ ] Add test to `src/widgets/Widget.test.tsx`:

```tsx
test('渲染 decimalPointShifter', () => {
  const spec: WidgetSpec = { kind: 'decimalPointShifter', initial: '0.5', ops: [{ label: '×10', type: 'mult10' }] };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('decimal-shifter')).toBeInTheDocument();
});
```

- [ ] Add to `Widget.tsx`: `import { DecimalPointShifter } from './DecimalPointShifter';` + `case 'decimalPointShifter': return <DecimalPointShifter {...spec} />;`.
- [ ] tests + build pass. Commit `feat(widgets): wire DecimalPointShifter`.

---

## Task 5: LongDivision widget(TDD)

- [ ] Write `src/widgets/LongDivision.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LongDivision } from './LongDivision';

test('初始显示被除数 / 除数', () => {
  render(<LongDivision dividend={1} divisor={3} maxDigits={4} />);
  expect(screen.getByText(/1\s*÷\s*3/)).toBeInTheDocument();
});

test('点"下一位"展开除法,显示当前商', async () => {
  render(<LongDivision dividend={1} divisor={3} maxDigits={4} />);
  await userEvent.click(screen.getByRole('button', { name: /下一位|▶/ }));
  // 第一位商:0(整数部分)
  expect(screen.getByTestId('long-division-quotient')).toHaveTextContent(/0\./);
});

test('1÷3 展开到底:发现循环', async () => {
  render(<LongDivision dividend={1} divisor={3} maxDigits={6} />);
  // 多点几次"下一位"
  const next = screen.getByRole('button', { name: /下一位|▶/ });
  for (let i = 0; i < 4; i++) await userEvent.click(next);
  // 应该出现"循环"提示
  expect(screen.getByText(/循环/)).toBeInTheDocument();
});

test('重头按钮重置', async () => {
  render(<LongDivision dividend={1} divisor={3} maxDigits={4} />);
  await userEvent.click(screen.getByRole('button', { name: /下一位|▶/ }));
  await userEvent.click(screen.getByRole('button', { name: /重头|⟲/ }));
  expect(screen.getByTestId('long-division-quotient')).toHaveTextContent(/^0\.$|^$/);
});

test('data-testid="long-division"', () => {
  render(<LongDivision dividend={1} divisor={3} maxDigits={4} />);
  expect(screen.getByTestId('long-division')).toBeInTheDocument();
});
```

- [ ] Run → red.

- [ ] Write `src/widgets/LongDivision.tsx`:

```tsx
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
```

- [ ] Run → 5 pass(可能 4 — 第 4 个"重头"测试如果 quotientStr 初始就显示 "0." 则需要 `/^0\.$|^$/` 匹配。如果实现里初始 shown=1 时显示就是 "0." 那就 pass)。

- [ ] tests + build pass. Commit `feat(widgets): add LongDivision (long division + loop detection)`.

---

## Task 6: Wire LongDivision

- [ ] Add test + import + case in Widget.tsx. Commit `feat(widgets): wire LongDivision`.

---

## Task 7: 概念 1 — 小数乘整数

- [ ] Create `src/data/unit-decimals/concept-1-decimal-times-int.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptDecimalTimesInt: Concept = {
  id: 'decimal-times-int',
  title: '小数乘整数',
  goal: '会算 0.7 × 3 这样的小数乘整数;理解可以转化成"几个十分之一加几次" — 把 0.7 想成 7 个 0.1,3 个 0.7 就是 21 个 0.1 = 2.1。',
  scenario: {
    text:
      '上海地铁起步价 4 元,然后每隔 6 公里再加 0.5 元。一个 18 公里的行程,加价部分是 3 段 × 0.5 元 — 怎么算?\n' +
      '0.5 × 3 = ? 你可能直觉就答 1.5。今天我们看看这种"小数 × 整数"的题为什么能这么算,怎么算得稳。',
  },
  explain: [
    { type: 'p', text: '小数乘整数的方法:**先按整数乘,再点上小数点**。比如 0.5 × 3:先算 5 × 3 = 15,再点小数点 — 因为 0.5 有 1 位小数,积也点 1 位:1.5。' },
    { type: 'p', text: '为什么:0.5 = 5 × 0.1。所以 0.5 × 3 = 5 × 0.1 × 3 = 15 × 0.1 = 1.5。' },
    { type: 'callout', text: '关键陷阱:**别忘了点小数点!** 算完整数乘法 5×3=15,如果忘了点回小数点直接写 15,就错了。\n小数点的位置数法:**因数共有几位小数,积就有几位小数**。0.5 (1 位) × 3 (0 位) = 共 1 位,所以 1.5。' },
    { type: 'table', headers: ['题', '先按整数算', '点小数点', '积'], rows: [
      ['0.5 × 3',   '5 × 3 = 15',   '0.5 共 1 位 → 积 1 位', '1.5'],
      ['1.2 × 4',   '12 × 4 = 48',  '1.2 共 1 位 → 积 1 位', '4.8'],
      ['0.25 × 8',  '25 × 8 = 200', '0.25 共 2 位 → 积 2 位', '2.00 = 2'],
    ] },
  ],
  demo: {
    intro: '玩玩这个小数,点 ×10 看小数点怎么移动。理解之后,小数乘整数就是"先按整数算,再把小数点点回来"。',
    widget: { kind: 'decimalPointShifter', initial: '0.7', ops: [
      { label: '×10', type: 'mult10' },
      { label: '÷10', type: 'div10' },
      { label: '复位', type: 'reset' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill', stem: '0.6 × 5 = ＿＿', answer: '3', explain: '6×5=30,0.6 共 1 位,积点 1 位:3.0 = 3。' },
    { id: 'q2', level: 'base', kind: 'fill', stem: '1.2 × 4 = ＿＿', answer: '4.8', explain: '12×4=48,1.2 共 1 位,积 4.8。' },
    { id: 'q3', level: 'base', kind: 'choice', stem: '0.5 × 6 = ?',
      options: ['30', '3.0', '0.3', '0.30'],
      answerIndex: 1,
      explain: '5×6=30,0.5 共 1 位,积点 1 位:3.0(也就是 3)。\n陷阱:别忘了点小数点!' },
    { id: 'q4', level: 'base', kind: 'fill', stem: '0.25 × 4 = ＿＿', answer: '1', explain: '25×4=100,0.25 共 2 位,积点 2 位:1.00 = 1。' },
    { id: 'q5', level: 'base', kind: 'fill', stem: '2.5 × 3 = ＿＿', answer: '7.5', explain: '25×3=75,2.5 共 1 位,积 7.5。' },
    { id: 'q6', level: 'base', kind: 'fill', stem: '0.3 × 7 = ＿＿', answer: '2.1', explain: '3×7=21,0.3 共 1 位,积 2.1。' },
    { id: 'q7', level: 'plus', kind: 'fill', stem: '上海地铁某段加价 0.5 元/段,坐了 7 段。加价共 ＿＿ 元',
      answer: '3.5', explain: '0.5 × 7 = 3.5 元。' },
    { id: 'q8', level: 'plus', kind: 'fill', stem: '一斤苹果 6.8 元,妈妈买了 5 斤。共 ＿＿ 元',
      answer: '34', explain: '6.8 × 5 = 34 元。先算 68×5=340,6.8 共 1 位,积 34.0 = 34。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:小数乘整数为什么能"先按整数乘,再点小数点"?积有几位小数怎么数出来?',
};
```

- [ ] Add to `unit-decimals/index.ts` import + concepts array.
- [ ] tsc + tests + build pass. Commit `feat(data): decimals concept 1 (decimal × int)`.

---

## Task 8: 概念 2 — 小数乘小数

- [ ] Create `src/data/unit-decimals/concept-2-decimal-times-decimal.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptDecimalTimesDecimal: Concept = {
  id: 'decimal-times-decimal',
  title: '小数乘小数',
  goal: '会算 0.4 × 0.5 这样的小数乘小数。方法跟乘整数一样:**先按整数乘,再点小数点 — 但点的位数 = 两个因数的小数位数之和**。',
  scenario: {
    text:
      '一块边长 0.5 米的方形花砖,面积是多少平方米?\n' +
      '0.5 × 0.5 = ?(不是 1!)用刚学的方法:5×5=25,两个因数都是 1 位小数,共 2 位 → 积 0.25 平方米。',
  },
  explain: [
    { type: 'p', text: '小数 × 小数,跟前面一样:**先按整数乘,再点小数点**。但**点小数点的位数 = 两个因数的小数位数加起来**。' },
    { type: 'p', text: '例 0.4 × 0.5:先按整数:4 × 5 = 20。0.4 有 1 位小数,0.5 也有 1 位 → 共 2 位 → 积点 2 位:0.20(末尾的 0 可以去掉,即 0.2)。' },
    { type: 'callout', text: '关键陷阱:**两个因数都是小数时,积的小数位数是两位加起来 — 别只点 1 位!**\n0.4 × 0.5 = 0.2(不是 2 或 0.20 留 0,但 0.20 也对,化简是 0.2)。' },
    { type: 'table', headers: ['题', '整数乘', '位数总和', '积'], rows: [
      ['0.4 × 0.5', '4×5=20', '1+1=2', '0.20 = 0.2'],
      ['0.3 × 0.2', '3×2=6', '1+1=2', '0.06'],
      ['1.5 × 0.4', '15×4=60', '1+1=2', '0.60 = 0.6'],
      ['0.25 × 0.4', '25×4=100', '2+1=3', '0.100 = 0.1'],
    ] },
  ],
  demo: {
    intro: '看小数点怎么移动:0.4 ×10 = 4,把 0.4 的小数点向右移 1 位变成 4。算完积之后再把小数点向左移回来 — 移的位数等于两个因数共有几位小数。',
    widget: { kind: 'decimalPointShifter', initial: '0.4', ops: [
      { label: '×10', type: 'mult10' },
      { label: '÷10', type: 'div10' },
      { label: '复位', type: 'reset' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill', stem: '0.3 × 0.2 = ＿＿', answer: '0.06', explain: '3×2=6,两数共 2 位,点 2 位:0.06。' },
    { id: 'q2', level: 'base', kind: 'fill', stem: '0.5 × 0.4 = ＿＿', answer: '0.2', explain: '5×4=20,共 2 位,点 2 位:0.20 = 0.2。' },
    { id: 'q3', level: 'base', kind: 'fill', stem: '0.5 × 0.5 = ＿＿', answer: '0.25', explain: '5×5=25,共 2 位,点 2 位:0.25。' },
    { id: 'q4', level: 'base', kind: 'choice', stem: '0.2 × 0.3 = ?',
      options: ['0.6', '0.06', '6', '6.0'],
      answerIndex: 1,
      explain: '2×3=6,共 2 位,积 0.06。\n陷阱:别只点 1 位写 0.6 — 两个 1 位小数相乘,积要点 2 位。' },
    { id: 'q5', level: 'base', kind: 'fill', stem: '1.5 × 0.4 = ＿＿', answer: '0.6', explain: '15×4=60,共 2 位,0.60 = 0.6。' },
    { id: 'q6', level: 'base', kind: 'fill', stem: '0.25 × 0.4 = ＿＿', answer: '0.1', explain: '25×4=100,共 3 位,0.100 = 0.1。' },
    { id: 'q7', level: 'plus', kind: 'fill', stem: '边长 0.3 米的方形布,面积是 ＿＿ 平方米',
      answer: '0.09', explain: '0.3 × 0.3 = 0.09 平方米。\n3×3=9,共 2 位,积 0.09。' },
    { id: 'q8', level: 'plus', kind: 'fill', stem: '一辆汽车每升油跑 11.2 千米,2.5 升能跑 ＿＿ 千米',
      answer: '28', explain: '11.2 × 2.5 = 28。先算 112×25=2800,11.2 共 1 位、2.5 共 1 位 → 积点 2 位:28.00 = 28。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:0.3 × 0.2 为什么不是 0.6 而是 0.06?积的小数位数怎么数?',
};
```

- [ ] Add to index, tsc/test/build, commit `feat(data): decimals concept 2 (decimal × decimal)`.

---

## Task 9: 概念 3 — 积/商的变化规律

- [ ] Create `src/data/unit-decimals/concept-3-product-quotient-changes.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptProductQuotientChanges: Concept = {
  id: 'product-quotient-changes',
  title: '积/商的变化规律',
  goal: '理解:**乘法**里一个因数 ×10,另一个不变 → 积 ×10;两个都 ×10 → 积 ×100。**除法**里被除数 ×10 → 商 ×10;除数 ×10 → 商 ÷10;被除数和除数同时 ×10 → 商不变。',
  scenario: {
    text:
      '你知道 6 × 4 = 24。那 60 × 4 是多少?6 × 40 呢?60 × 40 呢?不用重新算,有规律可循。\n' +
      '类似的:24 ÷ 6 = 4。那 240 ÷ 6、24 ÷ 60、240 ÷ 60 呢?',
  },
  explain: [
    { type: 'p', text: '**乘法规律**:一个因数变,另一个不变,积怎么变?' },
    { type: 'table', headers: ['题', '怎么变', '积'], rows: [
      ['6 × 4',     '基准', '24'],
      ['60 × 4',    '一个因数 ×10',  '240(积 ×10)'],
      ['6 × 40',    '另一个因数 ×10', '240(积 ×10)'],
      ['60 × 40',   '两个因数都 ×10', '2400(积 ×100)'],
    ] },
    { type: 'p', text: '**除法规律**:被除数和除数变,商怎么变?' },
    { type: 'table', headers: ['题', '怎么变', '商'], rows: [
      ['24 ÷ 6',   '基准',  '4'],
      ['240 ÷ 6',  '被除数 ×10',  '40(商 ×10)'],
      ['24 ÷ 60',  '除数 ×10',    '0.4(商 ÷10)'],
      ['240 ÷ 60', '都 ×10',      '4(商不变!)'],
    ] },
    { type: 'callout', text: '关键应用:**小数除法可以用"同时 ×10"消掉小数点!** 比如 0.6 ÷ 0.2 = 6 ÷ 2 = 3(两个都 ×10,商不变)。下一节专门讲。' },
  ],
  demo: {
    intro: '玩玩 ×10 / ÷10 按钮,看小数点怎么移。这就是"积/商变化"规律的视觉。',
    widget: { kind: 'decimalPointShifter', initial: '24', ops: [
      { label: '×10', type: 'mult10' },
      { label: '÷10', type: 'div10' },
      { label: '复位', type: 'reset' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill', stem: '已知 7 × 8 = 56,那 70 × 8 = ＿＿', answer: '560', explain: '一个因数 ×10,积 ×10:56 × 10 = 560。' },
    { id: 'q2', level: 'base', kind: 'fill', stem: '已知 12 × 5 = 60,那 12 × 50 = ＿＿', answer: '600', explain: '另一个因数 ×10,积 ×10:60 × 10 = 600。' },
    { id: 'q3', level: 'base', kind: 'fill', stem: '已知 8 × 9 = 72,那 80 × 90 = ＿＿', answer: '7200', explain: '两个因数都 ×10,积 ×100:72 × 100 = 7200。' },
    { id: 'q4', level: 'base', kind: 'fill', stem: '已知 36 ÷ 4 = 9,那 360 ÷ 4 = ＿＿', answer: '90', explain: '被除数 ×10,商 ×10:9 × 10 = 90。' },
    { id: 'q5', level: 'base', kind: 'choice', stem: '已知 36 ÷ 4 = 9,那 36 ÷ 40 = ?',
      options: ['90', '9', '0.9', '0.09'],
      answerIndex: 2,
      explain: '除数 ×10,商 ÷10:9 ÷ 10 = 0.9。' },
    { id: 'q6', level: 'base', kind: 'fill', stem: '已知 480 ÷ 6 = 80,那 4800 ÷ 60 = ＿＿', answer: '80', explain: '被除数和除数都 ×10,商不变,还是 80。' },
    { id: 'q7', level: 'plus', kind: 'fill', stem: '一支笔 0.5 元,买 10 支多少钱?100 支呢?(先填 10 支的钱)',
      answer: '5', explain: '0.5 × 10 = 5 元。小数点向右移 1 位。100 支就是 50 元。' },
    { id: 'q8', level: 'plus', kind: 'fill', stem: '已知 1.6 × 0.5 = 0.8,那 16 × 0.05 = ＿＿',
      answer: '0.8', explain: '1.6 × 10 = 16,0.5 ÷ 10 = 0.05,一个 ×10、一个 ÷10 相互抵消,积不变 = 0.8。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:除法里被除数和除数都 ×10,商为什么不变?这有什么用?',
};
```

- [ ] Add to index, tsc/test/build, commit `feat(data): decimals concept 3 (product/quotient changes)`.

---

## Task 10: 概念 4 — 小数除法

- [ ] Create `src/data/unit-decimals/concept-4-decimal-division.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptDecimalDivision: Concept = {
  id: 'decimal-division',
  title: '小数除法(除整数 / 除小数)',
  goal: '会算 7.2 ÷ 3 这样的小数除以整数;会处理 7.2 ÷ 0.3 这样的小数除以小数 — 利用"被除数除数同时 ×10"消掉小数点。',
  scenario: {
    text:
      '一包饼干 7.2 元,3 个朋友均分。每人付多少?\n' +
      '7.2 ÷ 3 = ?\n' +
      '更难一点:一根 7.2 米的绳子,每 0.3 米剪一段,能剪几段?\n' +
      '7.2 ÷ 0.3 = ?',
  },
  explain: [
    { type: 'p', text: '**小数 ÷ 整数**:按整数除法的步骤算,商的小数点跟被除数对齐。例 7.2 ÷ 3:7 ÷ 3 商 2 余 1,带下 2 变 12,12 ÷ 3 = 4,所以 2.4。' },
    { type: 'p', text: '**小数 ÷ 小数**:用上一节的"商不变"规律 — 被除数和除数**同时 ×10**(或 ×100、×1000),把除数变成整数,再按"小数除整数"做。' },
    { type: 'p', text: '例 7.2 ÷ 0.3:同时 ×10 → 72 ÷ 3 = 24。所以 7.2 ÷ 0.3 = 24。' },
    { type: 'callout', text: '关键陷阱:**同时 ×10 或 ÷10 时,被除数和除数都要做!** 只对一个做,商就变了。\n例如 7.2 ÷ 0.3,如果只把 0.3 ×10 变 3,被除数还是 7.2,商就成了 7.2 ÷ 3 = 2.4(错!)。\n正确做法:**两个一起 ×10**,7.2 → 72,0.3 → 3,商 24 ✓。' },
    { type: 'table', headers: ['题', '怎么做', '商'], rows: [
      ['7.2 ÷ 3', '直接算,小数点对齐', '2.4'],
      ['7.2 ÷ 0.3', '同时 ×10 → 72 ÷ 3', '24'],
      ['0.6 ÷ 0.2', '同时 ×10 → 6 ÷ 2', '3'],
      ['0.15 ÷ 0.3', '同时 ×10 → 1.5 ÷ 3', '0.5'],
    ] },
  ],
  demo: {
    intro: '看小数点同时移动 — 这就是"消掉小数点"的视觉。',
    widget: { kind: 'decimalPointShifter', initial: '0.6', ops: [
      { label: '×10', type: 'mult10' },
      { label: '÷10', type: 'div10' },
      { label: '复位', type: 'reset' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill', stem: '6.3 ÷ 3 = ＿＿', answer: '2.1', explain: '小数 ÷ 整数:直接除,2.1。' },
    { id: 'q2', level: 'base', kind: 'fill', stem: '8.4 ÷ 4 = ＿＿', answer: '2.1', explain: '直接除:2.1。' },
    { id: 'q3', level: 'base', kind: 'fill', stem: '0.6 ÷ 0.2 = ＿＿', answer: '3', explain: '同时 ×10 → 6 ÷ 2 = 3。' },
    { id: 'q4', level: 'base', kind: 'fill', stem: '7.2 ÷ 0.3 = ＿＿', answer: '24', explain: '同时 ×10 → 72 ÷ 3 = 24。' },
    { id: 'q5', level: 'base', kind: 'choice', stem: '算 4.8 ÷ 0.6,最简单的办法是?',
      options: [
        '先算 4.8 ÷ 6,再 ÷10',
        '同时 ×10 → 48 ÷ 6',
        '同时 ÷10 → 0.48 ÷ 0.06',
        '直接除,不变形',
      ],
      answerIndex: 1,
      explain: '同时 ×10:48 ÷ 6 = 8。这是最简洁的。' },
    { id: 'q6', level: 'base', kind: 'fill', stem: '0.36 ÷ 0.04 = ＿＿', answer: '9', explain: '同时 ×100 → 36 ÷ 4 = 9。' },
    { id: 'q7', level: 'plus', kind: 'fill', stem: '一根 6.3 米的绳子,每 0.9 米剪一段,能剪 ＿＿ 段',
      answer: '7', explain: '6.3 ÷ 0.9 → 同时 ×10 → 63 ÷ 9 = 7 段。' },
    { id: 'q8', level: 'plus', kind: 'choice', stem: '算 7.2 ÷ 0.3,小李只把除数 0.3 ×10 变成 3,被除数还是 7.2,算出 2.4。他错在哪?',
      options: [
        '没错,2.4 对',
        '被除数也要 ×10 变 72,商应该是 24',
        '除数不该变',
        '应该 ÷10 不是 ×10',
      ],
      answerIndex: 1,
      explain: '陷阱:**两边要一起 ×10**,只动一边商就变了。\n正确:7.2 → 72,0.3 → 3,商 24。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:为什么 7.2 ÷ 0.3 = 24 而不是 2.4?"消掉小数点"是怎么做的?',
};
```

- [ ] Add to index, tsc/test/build, commit `feat(data): decimals concept 4 (decimal division)`.

---

## Task 11: 概念 5 — 循环小数

- [ ] Create `src/data/unit-decimals/concept-5-repeating-decimal.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptRepeatingDecimal: Concept = {
  id: 'repeating-decimal',
  title: '循环小数',
  goal: '知道有些除法算不完 — 1 ÷ 3 = 0.333...,会无限循环;会用"循环节"和点(•)表示;会区分**有限小数** vs **无限循环小数** vs **无限不循环小数**(后者后面才会学)。',
  scenario: {
    text:
      '一根 1 米的绳子,均分给 3 个人,每人多少米?\n' +
      '1 ÷ 3 = ? 你列竖式做:0.3 余 0.1;把余数当 0.10 继续除,得 0.03 余 0.01;再继续,0.003...无穷无尽,商一直是 3,余数一直是 1,根本算不完!\n' +
      '这就是**循环小数** — 商里有一段数字会一直重复。',
  },
  explain: [
    { type: 'p', text: '除法算到某一步,如果**余数和之前出现过的余数一样**,商也会从这里开始重复,变成"循环小数"。' },
    { type: 'p', text: '例 1 ÷ 3:第一步余 0.1;第二步余 0.01(还是 1!只是位数小);所以商 0.333...一直 3 下去。我们写作 **0.3̇**(3 上面一个点)或 **0.3̇** = 0.333...,这个一直重复的"3"叫**循环节**。' },
    { type: 'callout', text: '关键区分:\n• **有限小数**:除法能除尽,如 1 ÷ 4 = 0.25\n• **无限循环小数**:除不尽,但有循环节,如 1 ÷ 3 = 0.3̇,2 ÷ 11 = 0.18̇1̇\n• **无限不循环小数**:除不尽,没循环节,如 π(圆周率) = 3.14159...(初中再学)' },
    { type: 'table', headers: ['题', '商', '类型'], rows: [
      ['1 ÷ 4', '0.25', '有限小数'],
      ['1 ÷ 3', '0.3̇ = 0.333...', '无限循环小数(循环节 3)'],
      ['1 ÷ 6', '0.16̇ = 0.1666...', '无限循环小数(循环节 6)'],
      ['2 ÷ 11', '0.1̇8̇ = 0.181818...', '无限循环小数(循环节 18)'],
    ] },
  ],
  demo: {
    intro: '看 1 ÷ 3 一位一位算,看余数怎么变 — 一旦余数重复出现,你就知道商也会从那儿开始重复了。',
    widget: { kind: 'longDivision', dividend: 1, divisor: 3, maxDigits: 6 },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'choice', stem: '1 ÷ 3 的商是什么类型?',
      options: ['有限小数', '无限循环小数', '无限不循环小数', '整数'],
      answerIndex: 1,
      explain: '1÷3=0.333...,数字 3 一直重复,是无限循环小数。' },
    { id: 'q2', level: 'base', kind: 'fill', stem: '1 ÷ 3 = 0.＿＿＿...(填循环的数字)', answer: '333', explain: '一直循环 3。' },
    { id: 'q3', level: 'base', kind: 'choice', stem: '哪个是有限小数?',
      options: ['1 ÷ 3', '2 ÷ 11', '1 ÷ 4', '1 ÷ 7'],
      answerIndex: 2,
      explain: '1 ÷ 4 = 0.25,除得尽,是有限小数。其他都是无限循环。' },
    { id: 'q4', level: 'base', kind: 'fill', stem: '2 ÷ 11 = 0.＿＿＿...(填循环节)', answer: '18', explain: '0.181818...,循环节是 "18"。' },
    { id: 'q5', level: 'base', kind: 'truefalse', stem: '"循环小数因为有"...",所以没有一个准确的值。"对还是错?', answer: false,
      explain: '错!循环小数是一个准确的值,只是写不出有限位。\n例:1÷3 的准确值就是 0.333...(用分数 1/3 写最精确)。' },
    { id: 'q6', level: 'base', kind: 'fill', stem: '1 ÷ 6 = 0.1＿＿＿...(填循环节)', answer: '6', explain: '0.1666...,循环节是 6(从第二位开始循环)。' },
    { id: 'q7', level: 'plus', kind: 'choice', stem: '下面哪个除法做出来是有限小数?',
      options: ['1 ÷ 3', '1 ÷ 6', '1 ÷ 8', '1 ÷ 9'],
      answerIndex: 2,
      explain: '1÷8=0.125,有限。其他都是无限循环。\n规律:分母只含 2 和 5 的因数,才能化成有限小数。' },
    { id: 'q8', level: 'plus', kind: 'fill', stem: '5 ÷ 6 = 0.8＿＿＿...(填循环节)', answer: '3', explain: '0.8333...,循环节是 3。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:除法什么时候除得尽、什么时候会循环?循环小数是不是"不准确"?',
};
```

- [ ] Add to index. tsc + tests + build. Commit `feat(data): decimals concept 5 (repeating decimal) + complete unit`.

---

## Task 12: 走查 + 验收

- [ ] `npm run test:ci && npm run build` — 全过。
- [ ] 走查 5 概念文件 + index 顺序: decimal-times-int → decimal-times-decimal → product-quotient-changes → decimal-division → repeating-decimal。
- [ ] Widget.tsx 有 decimalPointShifter + longDivision 两 case。
- [ ] 修小问题(如果有), commit `polish(decimals): walkthrough fixes`。

Report final counts + commit history.
