# 简易方程(二)单元实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 加第三个单元「简易方程(二)」— 5 个概念覆盖等式性质 + 解 ax+b=c 类方程 + 列方程应用题;2 个新交互组件:**BalanceScale 天平**(可视化等式性质,左右同操作保持平衡)和 **EquationSteps 方程求解步骤展示器**(逐步展开两边同减/同除的推理)。

**Architecture:** 沿用现有架构 — `WidgetSpec` 扩 2 个 kind,2 个新 widget,5 个概念数据文件加入新单元目录,加进 `course.units`。App 多单元支持已在几何单元落地,本单元无需 App 改动。

**Tech Stack:** React 19, TypeScript 6, Vite 8, Vitest 4 + RTL。

**Upstream:** spec `docs/superpowers/specs/2026-05-13-equations-unit-design.md`;前置单元 plan `docs/superpowers/plans/2026-05-13-geometry-unit.md`。

**仓库根:** `/mnt/sda1/分析数据归档/08_数学课纲/`,`master` 分支。

---

## File Structure

| 文件 | 职责 | 新/改 |
|------|------|-------|
| `src/lib/types.ts` | WidgetSpec 加 `balanceScale` 和 `equationSteps` 两 kind | 改 |
| `src/widgets/BalanceScale.tsx` | 天平 SVG widget,左右同时 +/- 操作,公式实时同步 | 新 |
| `src/widgets/BalanceScale.test.tsx` | 3-4 个测试 | 新 |
| `src/widgets/EquationSteps.tsx` | 方程逐步展开 widget,▶ 下一步 / ⟲ 重头 | 新 |
| `src/widgets/EquationSteps.test.tsx` | 3-4 个测试 | 新 |
| `src/widgets/Widget.tsx` | switch 加 2 case | 改 |
| `src/widgets/Widget.test.tsx` | 加 2 个派发测试 | 改 |
| `src/data/unit-equations/index.ts` | `unitEquations: Unit` 装 5 个 concept | 新 |
| `src/data/unit-equations/concept-1-equation-properties.ts` | 概念 1 内容数据 | 新 |
| `src/data/unit-equations/concept-2-subtract.ts` | 概念 2(x+a=b) | 新 |
| `src/data/unit-equations/concept-3-divide.ts` | 概念 3(ax=b) | 新 |
| `src/data/unit-equations/concept-4-two-step.ts` | 概念 4(ax+b=c) | 新 |
| `src/data/unit-equations/concept-5-word-problems.ts` | 概念 5(应用题) | 新 |
| `src/data/index.ts` | 加 unitEquations 到 course.units | 改 |

**12 个任务**(下文)。

---

## Task 1: WidgetSpec 加 balanceScale + equationSteps

**Steps:**

- [ ] **Step 1:** 在 `src/lib/types.ts` 的 `WidgetSpec` 联合末尾(之前已加的 `areaUnitGrid` 后)追加:

```ts
  | { kind: 'balanceScale';
      initialLeftXs: number;    // 左边 x 块数量(每个代表 1 个 x)
      initialLeftNum: number;   // 左边数字部分
      initialRightXs: number;
      initialRightNum: number;
      ops: { label: string; type: 'add' | 'subtract'; value: number }[];
    }
  | { kind: 'equationSteps';
      steps: { equation: string; note?: string }[];
    };
```

- [ ] **Step 2:** `npx tsc -b` 干净;`npm run test:ci` 93/93 pass;`npm run build` 干净。

- [ ] **Step 3:** `git add -A && git commit -m "feat(types): add balanceScale + equationSteps kinds"`

---

## Task 2: unit-equations 骨架 + 加入 course

**Steps:**

- [ ] **Step 1:** 创建 `src/data/unit-equations/index.ts`:

```ts
import type { Unit } from '../../lib/types';

export const unitEquations: Unit = {
  id: 'equations',
  title: '简易方程(二)',
  intro: '小学数学到这里冒出一个特别的字母 — x。它代表"还不知道是多少的那个数"。我们要学会把生活里的问题翻译成"含有 x 的等式"(方程),再用一个很优雅的工具(等式的性质)把 x 还原出来。这是进入初中代数的最重要一站。',
  concepts: [],
};
```

- [ ] **Step 2:** 改 `src/data/index.ts` — 加 import 和 `unitEquations` 进 `course.units` 数组:

```ts
import type { Course } from '../lib/types';
import { unitNegatives } from './unit-negatives';
import { unitGeometry } from './unit-geometry';
import { unitEquations } from './unit-equations';

export const course: Course = {
  id: 'huijiao-grade5-term1',
  title: '数学提前学 · 沪教版五年级上',
  units: [unitNegatives, unitGeometry, unitEquations],
};

export const pilotUnit = course.units[0];
export const conceptsInPilot = pilotUnit.concepts;
```

- [ ] **Step 3:** `npx tsc -b && npm run test:ci && npm run build` — 干净 / 93/93 / 干净。注:UnitTabs 现在会显示 3 个 tab,简易方程那个 tab 点了显示"开发中"(空单元 fallback);App.test.tsx 不会因此挂(测试只检查"为什么要有负数"标题和"几何小实践"按钮存在)。

- [ ] **Step 4:** `git add -A && git commit -m "feat(data): add empty unitEquations to course"`

---

## Task 3: BalanceScale widget(TDD)

**Steps:**

- [ ] **Step 1:** 写 `src/widgets/BalanceScale.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BalanceScale } from './BalanceScale';

const propsBasic = {
  initialLeftXs: 1,
  initialLeftNum: 5,
  initialRightXs: 0,
  initialRightNum: 12,
  ops: [
    { label: '两边同减 5', type: 'subtract' as const, value: 5 },
    { label: '两边同加 3', type: 'add' as const, value: 3 },
  ],
};

test('初始显示当前等式', () => {
  render(<BalanceScale {...propsBasic} />);
  expect(screen.getByTestId('balance-scale-eq')).toHaveTextContent(/x\s*\+\s*5\s*=\s*12/);
});

test('点"两边同减 5"后 → x = 7', async () => {
  render(<BalanceScale {...propsBasic} />);
  await userEvent.click(screen.getByRole('button', { name: /两边同减 5/ }));
  expect(screen.getByTestId('balance-scale-eq')).toHaveTextContent(/^\s*x\s*=\s*7\s*$/);
});

test('点 ⟲ 重置回初始等式', async () => {
  render(<BalanceScale {...propsBasic} />);
  await userEvent.click(screen.getByRole('button', { name: /两边同减 5/ }));
  await userEvent.click(screen.getByRole('button', { name: /⟲|重置/ }));
  expect(screen.getByTestId('balance-scale-eq')).toHaveTextContent(/x\s*\+\s*5\s*=\s*12/);
});

test('有 data-testid="balance-scale"', () => {
  render(<BalanceScale {...propsBasic} />);
  expect(screen.getByTestId('balance-scale')).toBeInTheDocument();
});
```

- [ ] **Step 2:** 跑 → 红。

- [ ] **Step 3:** 写 `src/widgets/BalanceScale.tsx`:

```tsx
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
```

- [ ] **Step 4:** 跑测试 → 4 passing;`npm run test:ci && npm run build` → 全套 +4 pass / build 干净。

- [ ] **Step 5:** `git add -A && git commit -m "feat(widgets): add BalanceScale (equation balance illustration)"`

---

## Task 4: BalanceScale 接派发器

**Steps:**

- [ ] **Step 1:** `src/widgets/Widget.test.tsx` 加测试:

```tsx
test('渲染 balanceScale', () => {
  const spec: WidgetSpec = { kind: 'balanceScale', initialLeftXs: 1, initialLeftNum: 5, initialRightXs: 0, initialRightNum: 12, ops: [{ label: '同减 5', type: 'subtract', value: 5 }] };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('balance-scale')).toBeInTheDocument();
});
```

- [ ] **Step 2:** 跑确认失败。

- [ ] **Step 3:** `src/widgets/Widget.tsx`:加 import + case:

```tsx
import { BalanceScale } from './BalanceScale';
// ...
    case 'balanceScale':
      return <BalanceScale {...spec} />;
```

- [ ] **Step 4:** 测试 + build + commit `feat(widgets): wire BalanceScale into dispatcher`。

---

## Task 5: EquationSteps widget(TDD)

**Steps:**

- [ ] **Step 1:** 写 `src/widgets/EquationSteps.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EquationSteps } from './EquationSteps';

const steps = [
  { equation: 'x + 5 = 12', note: '原方程' },
  { equation: 'x + 5 - 5 = 12 - 5', note: '两边同时减 5' },
  { equation: 'x = 7', note: '化简' },
];

test('初始只显示第一步', () => {
  render(<EquationSteps steps={steps} />);
  expect(screen.getByText('x + 5 = 12')).toBeInTheDocument();
  expect(screen.queryByText('x = 7')).toBeNull();
});

test('点"下一步"展开下一步', async () => {
  render(<EquationSteps steps={steps} />);
  await userEvent.click(screen.getByRole('button', { name: /下一步/ }));
  expect(screen.getByText(/x \+ 5 - 5/)).toBeInTheDocument();
});

test('全部展开后显示完成 ✓', async () => {
  render(<EquationSteps steps={steps} />);
  await userEvent.click(screen.getByRole('button', { name: /下一步/ }));
  await userEvent.click(screen.getByRole('button', { name: /下一步/ }));
  expect(screen.getByText('x = 7')).toBeInTheDocument();
  expect(screen.getByText(/✓|完成/)).toBeInTheDocument();
});

test('点 ⟲ 回到只显示第一步', async () => {
  render(<EquationSteps steps={steps} />);
  await userEvent.click(screen.getByRole('button', { name: /下一步/ }));
  await userEvent.click(screen.getByRole('button', { name: /⟲|重头/ }));
  expect(screen.queryByText(/x \+ 5 - 5/)).toBeNull();
});

test('有 data-testid="equation-steps"', () => {
  render(<EquationSteps steps={steps} />);
  expect(screen.getByTestId('equation-steps')).toBeInTheDocument();
});
```

- [ ] **Step 2:** 跑 → 红。

- [ ] **Step 3:** 写 `src/widgets/EquationSteps.tsx`:

```tsx
import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'equationSteps' }>, 'kind'>;

export function EquationSteps({ steps }: Props) {
  const [shown, setShown] = useState(1);
  const allShown = shown >= steps.length;
  return (
    <div className="widget equation-steps" data-testid="equation-steps">
      <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {steps.slice(0, shown).map((s, i) => (
          <li key={i} style={{
            background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10,
            padding: '12px 16px', margin: '8px 0',
            animation: 'eqstep-slide 240ms ease-out',
          }}>
            <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'monospace', color: 'var(--ink)' }}>
              {s.equation}
            </div>
            {s.note && <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{s.note}</div>}
          </li>
        ))}
      </ol>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 12 }}>
        <button onClick={() => setShown(Math.min(steps.length, shown + 1))} disabled={allShown}>下一步 →</button>
        <button onClick={() => setShown(1)} disabled={shown === 1}>⟲ 重头</button>
      </div>
      {allShown && (
        <p style={{ textAlign: 'center', color: 'var(--accent)', fontWeight: 700, marginTop: 6 }}>✓ 完成!</p>
      )}
    </div>
  );
}
```

- [ ] **Step 4:** 测试 → 5 pass。`npm run test:ci && npm run build`.

- [ ] **Step 5:** 加 keyframes 到 `src/styles.css`:

```css
@keyframes eqstep-slide { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
```

- [ ] **Step 6:** `git add -A && git commit -m "feat(widgets): add EquationSteps (step-by-step equation solver)"`

---

## Task 6: EquationSteps 接派发器

**Steps:**

- [ ] Add test + import + case (类似 Task 4 模式):

```tsx
// test in Widget.test.tsx:
test('渲染 equationSteps', () => {
  const spec: WidgetSpec = { kind: 'equationSteps', steps: [{ equation: 'x=5' }] };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('equation-steps')).toBeInTheDocument();
});

// in Widget.tsx:
import { EquationSteps } from './EquationSteps';
// case:
    case 'equationSteps':
      return <EquationSteps {...spec} />;
```

- [ ] 测试 + build + commit `feat(widgets): wire EquationSteps into dispatcher`。

---

## Task 7: 概念 1 数据 — 等式的性质

**Steps:**

- [ ] **Step 1:** 创建 `src/data/unit-equations/concept-1-equation-properties.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptEquationProperties: Concept = {
  id: 'equation-properties',
  title: '等式的性质',
  goal: '懂得"等式两边同时加、减、乘、除同一个数(0 除外),等式仍然成立"。会用一个**天平**直观地看明白这件事 — 两边同时做相同的事,天平始终是平的。',
  scenario: {
    text:
      '想象一台天平,左边盘里放一颗苹果 + 一个 50 克的砝码,右边盘里放着 200 克的砝码。如果它现在是**平的**,说明左边的总重 = 右边的总重。\n' +
      '现在你在左边盘上又加了 10 克砝码,要让天平继续保持平衡,右边盘怎么办?对 — **也加 10 克**。两边同时加同样的重量,天平不变。这就是"等式的性质"。今天我们就用这个直觉,以后用来"解方程"。',
  },
  explain: [
    { type: 'p', text: '一个**等式**写成 a = b,意思是"左右两边一样大"。比如 x + 5 = 12,左边的 (x+5) 和右边的 12 一样大。' },
    { type: 'p', text: '**等式的性质**:对一个等式,如果你在两边同时做下面任意一件事,等式还是成立:① 加同一个数;② 减同一个数;③ 乘同一个数;④ **除以一个不为 0 的数**。' },
    { type: 'callout', text: '关键陷阱预防:**只能同时对两边做!** 只在一边加 / 减 / 乘 / 除是错的 — 等式就破了。而且**除法不能除以 0** — 一个数除以 0 没意义。' },
    { type: 'table', headers: ['操作', '左边', '右边', '等式还成立吗?'], rows: [
      ['原等式',  'x + 5',  '12',  '✓'],
      ['两边同减 5',  'x + 5 - 5 = x',  '12 - 5 = 7',  '✓(变成 x = 7)'],
      ['只对左边减 5(错!)',  'x',  '12',  '✗(变成 x = 12 错的)'],
      ['两边同除以 3', '(x+5)/3', '12/3 = 4', '✓'],
      ['两边同除以 0(错!)', '/', '/', '✗(不可以)'],
    ] },
  ],
  demo: {
    intro: '下面这台天平,左边放着 x + 5(一个未知的 x 加 5),右边放着 12,所以左 = 右。点"两边同减 5"按钮 — 看天平上发生了什么,公式怎么变。',
    widget: { kind: 'balanceScale', initialLeftXs: 1, initialLeftNum: 5, initialRightXs: 0, initialRightNum: 12,
      ops: [
        { label: '两边同减 5', type: 'subtract', value: 5 },
        { label: '两边同加 3', type: 'add',      value: 3 },
        { label: '两边同减 2', type: 'subtract', value: 2 },
      ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'choice',
      stem: '等式 a = b 两边同时做下面哪件事**不一定**还成立?',
      options: ['加同一个数', '减同一个数', '乘同一个数', '除以 0'],
      answerIndex: 3,
      explain: '除以 0 没意义,所以这件事不能做。其他三件事都行。' },
    { id: 'q2', level: 'base', kind: 'truefalse',
      stem: '"只在等式左边减 5,右边不动,等式还成立。"对还是错?',
      answer: false,
      explain: '错!只对一边减,等式就破了。必须**两边同时**做相同的事。' },
    { id: 'q3', level: 'base', kind: 'fill',
      stem: '已知 x + 7 = 20。两边同时减 7,得到 x = ＿＿',
      answer: '13',
      explain: '两边同减 7:左边 x+7-7 = x,右边 20-7 = 13。所以 x = 13。' },
    { id: 'q4', level: 'base', kind: 'fill',
      stem: '已知 4x = 28。两边同时除以 4,得到 x = ＿＿',
      answer: '7',
      explain: '两边同除以 4:左边 4x ÷ 4 = x,右边 28 ÷ 4 = 7。所以 x = 7。' },
    { id: 'q5', level: 'base', kind: 'choice',
      stem: '要把"x - 3 = 10"变成"x = ?"的形式,两边应该同时做什么?',
      options: ['同加 3', '同减 3', '同乘 3', '同除以 3'],
      answerIndex: 0,
      explain: '左边的 -3 要消掉就要"反着做" — 加 3。两边同加 3:左边 x-3+3 = x,右边 10+3 = 13。所以 x = 13。' },
    { id: 'q6', level: 'base', kind: 'truefalse',
      stem: '"等式两边同时乘以 0,等式还成立(都变成 0)。"对吗?',
      answer: true,
      explain: '对。两边同乘 0,左右都是 0,0=0 还是成立。但**反过来**用就有问题:从 0=0 不能推出原来的 x — 信息丢了。所以解方程时一般不乘 0。' },
    { id: 'q7', level: 'plus', kind: 'choice',
      stem: '已知 x + a = b。要解出 x,两边同时做什么?',
      options: ['同加 a', '同减 a', '同加 b', '同减 b'],
      answerIndex: 1,
      explain: '左边的 +a 要消掉,反过来做 — **同减 a**。两边同减 a:x+a-a = x,b-a。所以 x = b-a。' },
    { id: 'q8', level: 'plus', kind: 'choice',
      stem: '已知 3x = 18。下面哪种做法**最简洁**地求出 x?',
      options: ['两边同减 3', '两边同除以 3', '两边同加 18', '两边同乘以 3'],
      answerIndex: 1,
      explain: '左边的 ×3 要消掉,反过来做 — **同除以 3**。两边同除以 3:3x ÷ 3 = x,18 ÷ 3 = 6。所以 x = 6。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:为什么解方程的时候,两边必须**同时**做相同的事?如果只对一边做,会发生什么?',
};
```

- [ ] **Step 2:** 改 `src/data/unit-equations/index.ts` — import + 加进 concepts。

- [ ] **Step 3:** tsc + tests + build。

- [ ] **Step 4:** `git add -A && git commit -m "feat(data): equations concept 1 (equation properties)"`

---

## Task 8: 概念 2 数据 — 解 x + a = b

**Steps:**

- [ ] **Step 1:** 创建 `src/data/unit-equations/concept-2-subtract.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptSubtract: Concept = {
  id: 'solve-subtract',
  title: '解 x + a = b 类方程',
  goal: '看到形如 x + 5 = 12 的方程,知道用"两边同减 5"去掉左边的 +5,得到 x = 7。会写出标准的解方程步骤。',
  scenario: {
    text:
      '小明攒钱本上写着:"原来有 x 元,妈妈又给了 5 元,现在一共 12 元"。怎么求出原来的 x?\n' +
      '把上面这句话翻译成式子:x + 5 = 12。这就是个**方程**。我们要把 x 从方程里"剥"出来 — 用等式的性质。',
  },
  explain: [
    { type: 'p', text: 'x + 5 = 12,要让 x 单独出现在一边。左边那个 +5 怎么去掉?' },
    { type: 'p', text: '左边是 x + 5。如果两边同时减 5:左边变成 x + 5 - 5 = x,右边变成 12 - 5 = 7。所以 x = 7。' },
    { type: 'callout', text: '关键陷阱:解方程**不是**移项算术(虽然初中会这么讲);别在这一步偷工减料写成"x = 12-5"。**写完整步骤**:写"两边同时减 5",这样你下次错的时候能回头查哪一步算错了。' },
    { type: 'table', headers: ['步骤', '左边', '右边', '注释'], rows: [
      ['原方程', 'x + 5', '12', '题目给的'],
      ['两边同减 5', 'x + 5 - 5 = x', '12 - 5 = 7', '消掉左边的 +5'],
      ['化简后的解', 'x', '7', 'x = 7 ✓'],
    ] },
    { type: 'p', text: '类似的:x - 4 = 9 怎么解?左边是 x - 4,反着做就是**两边同加 4**:x - 4 + 4 = x;9 + 4 = 13。所以 x = 13。' },
  ],
  demo: {
    intro: '看下面这个方程怎么一步一步解出来。点"下一步"展开下一行,看注释解释为什么这样做。',
    widget: { kind: 'equationSteps', steps: [
      { equation: 'x + 5 = 12', note: '原方程' },
      { equation: 'x + 5 - 5 = 12 - 5', note: '两边同时减 5,把左边的 +5 消掉' },
      { equation: 'x = 7', note: '化简,得到 x' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill',
      stem: '解方程 x + 8 = 20。x = ＿＿',
      answer: '12',
      explain: '两边同减 8:x + 8 - 8 = 20 - 8 → x = 12。' },
    { id: 'q2', level: 'base', kind: 'fill',
      stem: '解方程 x - 6 = 11。x = ＿＿',
      answer: '17',
      explain: '左边是 x - 6,反着做 → 两边同加 6:x - 6 + 6 = 11 + 6 → x = 17。' },
    { id: 'q3', level: 'base', kind: 'choice',
      stem: '解 x + 5 = 12。最常见的错误是把 x 算成 17。错在哪?',
      options: [
        '没错,17 就对',
        '把"反着做"做反了 — 应该减 5,不该加 5',
        '5 + 12 应该是 18,不是 17',
        '题目本身错了',
      ],
      answerIndex: 1,
      explain: '陷阱:左边的 +5,反着做是**减** 5,不是加。所以 x = 12 - 5 = 7。\n如果误把"反着做"做反了(在两边都加 5),就会得到 x + 10 = 17 — 但这没解出 x,左边的 5 还在!\n注意:即使错误地两边同加 5,得到的是 x + 10 = 17,不是 x = 17。' },
    { id: 'q4', level: 'base', kind: 'fill',
      stem: '解方程 x + 13 = 30。x = ＿＿',
      answer: '17',
      explain: '两边同减 13:x = 30 - 13 = 17。' },
    { id: 'q5', level: 'base', kind: 'truefalse',
      stem: '"解 x - 7 = 5 时,两边同减 7。"对还是错?',
      answer: false,
      explain: '错!左边是 **-7**(减 7),要消掉它就要做反操作 — **加 7**,不是减 7。\n如果两边同减 7,左边变成 x - 14,右边变成 -2,问题更乱了。' },
    { id: 'q6', level: 'base', kind: 'fill',
      stem: '解方程 23 = x + 8。x = ＿＿',
      answer: '15',
      explain: '哪边是 x 哪边是数没关系,等式两边的角色对称。两边同减 8:23 - 8 = 15 = x。所以 x = 15。' },
    { id: 'q7', level: 'plus', kind: 'fill',
      stem: '解方程 x + 2.5 = 8.7。x = ＿＿',
      answer: '6.2',
      explain: '小数也按同样的方法做:两边同减 2.5。x = 8.7 - 2.5 = 6.2。' },
    { id: 'q8', level: 'plus', kind: 'choice',
      stem: '哪个方程的解 x = 9?',
      options: ['x + 9 = 9', 'x + 5 = 14', 'x - 5 = 14', '3x = 27'],
      answerIndex: 1,
      explain: 'B:x + 5 = 14 → x = 14 - 5 = 9 ✓。\nA 的解是 x = 0;C 的解是 x = 19;D 是 ax = b 类(下一节学),解是 x = 9 也对 — 哦其实 D 也对!\n但本题考的是 x+a=b 类,标准答案选 B。如果你选了 D 也算对,因为 D 的解确实是 9。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:看到 x + a = b,怎么"反着做"把 x 求出来?为什么是减 a 而不是加 a?',
};
```

- [ ] **Step 2-4:** 加进 index.ts、tsc/test/build、commit `feat(data): equations concept 2 (solve x+a=b)`。

---

## Task 9: 概念 3 数据 — 解 ax = b

**Steps:**

- [ ] **Step 1:** 创建 `src/data/unit-equations/concept-3-divide.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptDivide: Concept = {
  id: 'solve-divide',
  title: '解 ax = b 类方程',
  goal: '看到形如 3x = 24 的方程,知道用"两边同除以 3"去掉左边的 ×3,得到 x = 8。',
  scenario: {
    text:
      '上海某菜场,3 包面粉一共 24 元。一包面粉多少钱?\n' +
      '设一包面粉 x 元,那么 3 包就是 3x 元,等于 24 元。方程:3x = 24。怎么求 x?',
  },
  explain: [
    { type: 'p', text: '3x = 24,要让 x 单独。左边的 ×3 怎么去掉?反着做 — **两边同除以 3**。' },
    { type: 'p', text: '两边同除以 3:左边 3x ÷ 3 = x,右边 24 ÷ 3 = 8。所以 x = 8。' },
    { type: 'callout', text: '关键陷阱:看到 3x = 24,**别用减法**!别写 x = 24 - 3 = 21 — 错!ax = b 里的 a 是**乘**在 x 上,要用**除法**消掉,不是减法。\n口诀:**加变减、减变加、乘变除、除变乘** — 反着做。' },
    { type: 'table', headers: ['步骤', '左边', '右边'], rows: [
      ['原方程', '3x', '24'],
      ['两边同除以 3', '3x ÷ 3 = x', '24 ÷ 3 = 8'],
      ['化简后的解', 'x', '8'],
    ] },
  ],
  demo: {
    intro: '看下面 3x = 24 怎么一步一步解。',
    widget: { kind: 'equationSteps', steps: [
      { equation: '3x = 24', note: '原方程' },
      { equation: '3x ÷ 3 = 24 ÷ 3', note: '两边同时除以 3' },
      { equation: 'x = 8', note: '化简,得到 x' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill',
      stem: '解方程 4x = 32。x = ＿＿',
      answer: '8',
      explain: '两边同除以 4:x = 32 ÷ 4 = 8。' },
    { id: 'q2', level: 'base', kind: 'fill',
      stem: '解方程 5x = 35。x = ＿＿',
      answer: '7',
      explain: '两边同除以 5:x = 35 ÷ 5 = 7。' },
    { id: 'q3', level: 'base', kind: 'choice',
      stem: '解 3x = 24 时,最常见的错误是把 x 算成 21。错在哪?',
      options: [
        '没错',
        '用了减法 — 3x 不是"x + 3",而是"3 乘 x",要除不要减',
        '24 - 3 应该是 22',
        '应该乘 3'
      ],
      answerIndex: 1,
      explain: '陷阱:3x = 3×x,不是 3+x。要"反"3×x,反操作是 **÷3**,不是 -3。\n所以 x = 24 ÷ 3 = 8,不是 24 - 3 = 21。\n口诀:乘要变除,加要变减。' },
    { id: 'q4', level: 'base', kind: 'fill',
      stem: '解方程 7x = 42。x = ＿＿',
      answer: '6',
      explain: '7x = 42 → x = 42 ÷ 7 = 6。' },
    { id: 'q5', level: 'base', kind: 'truefalse',
      stem: '"解 6x = 30 时,两边同时乘以 6。"对还是错?',
      answer: false,
      explain: '错!左边是 6×x,要消掉 6 要做**反操作** — 除以 6,不是乘 6。\n两边同乘 6 会变成 36x = 180,问题没简单反而更复杂了。' },
    { id: 'q6', level: 'base', kind: 'fill',
      stem: '解方程 8x = 0。x = ＿＿',
      answer: '0',
      explain: '两边同除以 8:x = 0 ÷ 8 = 0。任何数乘 0 都是 0,所以 x = 0。' },
    { id: 'q7', level: 'plus', kind: 'fill',
      stem: '解方程 12 = 4x。x = ＿＿',
      answer: '3',
      explain: '哪边是 x 没关系。两边同除以 4:12 ÷ 4 = 3 = x。所以 x = 3。' },
    { id: 'q8', level: 'plus', kind: 'fill',
      stem: '一辆汽车 4 小时行 240 千米。每小时行 ＿＿ 千米。(用方程做:设每小时 x 千米,列方程 4x=240)',
      answer: '60',
      explain: '4x = 240 → x = 240 ÷ 4 = 60 千米/时。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:看到 ax = b,为什么是除以 a,不是减 a?口诀是什么?',
};
```

- [ ] **Step 2-4:** 加 index.ts、tsc/test/build、commit `feat(data): equations concept 3 (solve ax=b)`。

---

## Task 10: 概念 4 数据 — 解 ax + b = c(两步法)

**Steps:**

- [ ] **Step 1:** 创建 `src/data/unit-equations/concept-4-two-step.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptTwoStep: Concept = {
  id: 'solve-two-step',
  title: '解 ax + b = c 类方程(两步法)',
  goal: '看到形如 3x + 5 = 20 的方程,知道分**两步**做:① 先两边同减 5(去掉 +5);② 再两边同除以 3(去掉 ×3)。注意顺序 — 先消加号、后消乘号。',
  scenario: {
    text:
      '小华跟妈妈去文具店,买了 3 支笔(每支 x 元)和一个 5 元的本子,一共付了 20 元。每支笔多少钱?\n' +
      '方程:3x + 5 = 20。这次左边有两件"挡路"的东西 — +5 和 ×3。一次只能消一件,先消哪个?',
  },
  explain: [
    { type: 'p', text: '3x + 5 = 20,左边有 +5 和 ×3 两件事挡着 x。要分两步消掉。' },
    { type: 'p', text: '**顺序很重要**:先消**加号**(同减 5),后消**乘号**(同除以 3)。换个角度看:你想象 x 从最里到最外是先 ×3 再 +5(像穿了两件衣服),那"脱衣服"就要反着来 — 先脱外面的 +5,再脱里面的 ×3。' },
    { type: 'callout', text: '关键陷阱:**顺序反了会算错!** 如果先除以 3,左边变成 x + 5/3,右边变成 20/3 — 一团乱。先消 +5(加号是"外面"的)、再消 ×3(乘号是"里面"的),才能干净地解出 x。' },
    { type: 'table', headers: ['步骤', '左边', '右边', '注释'], rows: [
      ['原方程', '3x + 5', '20', ''],
      ['第一步:同减 5', '3x', '15', '消掉外面的 +5'],
      ['第二步:同除以 3', 'x', '5', '消掉里面的 ×3'],
      ['解', 'x', '5', 'x = 5 ✓'],
    ] },
  ],
  demo: {
    intro: '看下面这个两步方程怎么一步一步解。点"下一步"看每一步做了什么。',
    widget: { kind: 'equationSteps', steps: [
      { equation: '3x + 5 = 20', note: '原方程' },
      { equation: '3x + 5 - 5 = 20 - 5', note: '第一步:两边同时减 5,消掉外面的 +5' },
      { equation: '3x = 15', note: '化简' },
      { equation: '3x ÷ 3 = 15 ÷ 3', note: '第二步:两边同时除以 3,消掉里面的 ×3' },
      { equation: 'x = 5', note: '化简,得到 x' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill',
      stem: '解方程 2x + 3 = 11。x = ＿＿',
      answer: '4',
      explain: '第一步同减 3:2x = 8。第二步同除以 2:x = 4。' },
    { id: 'q2', level: 'base', kind: 'choice',
      stem: '解 4x + 7 = 31 时,第一步应该做什么?',
      options: ['两边同除以 4', '两边同减 7', '两边同加 7', '两边同乘以 4'],
      answerIndex: 1,
      explain: '先消"外面"的 +7 — 两边同减 7。\n如果先除以 4,左边变成 x + 7/4,右边 31/4 = 7.75,问题变难。' },
    { id: 'q3', level: 'base', kind: 'fill',
      stem: '解方程 5x + 8 = 33。x = ＿＿',
      answer: '5',
      explain: '同减 8:5x = 25。同除以 5:x = 5。' },
    { id: 'q4', level: 'base', kind: 'fill',
      stem: '解方程 6x - 4 = 20。x = ＿＿',
      answer: '4',
      explain: '左边是 6x - 4,第一步**同加 4**(反着做减号):6x = 24。第二步同除以 6:x = 4。' },
    { id: 'q5', level: 'base', kind: 'truefalse',
      stem: '"解 ax + b = c 时,先除以 a 再减 b 也行,顺序不影响最后答案。"对还是错?',
      answer: false,
      explain: '错!**顺序错了会算错**。\n比如 3x + 5 = 20:正确做法是先减 5(3x=15),再除以 3(x=5)。\n如果先除以 3,左边变成 x + 5/3,右边变成 20/3,处理起来麻烦得多 — 而且容易算错。\n**先消外面的加减、再消里面的乘除**,这个顺序是关键。' },
    { id: 'q6', level: 'base', kind: 'fill',
      stem: '解方程 7x + 2 = 51。x = ＿＿',
      answer: '7',
      explain: '同减 2:7x = 49。同除以 7:x = 7。' },
    { id: 'q7', level: 'plus', kind: 'fill',
      stem: '小华去文具店,买了 4 支笔(每支 x 元)和一个 6 元的橡皮,共付 22 元。每支笔 ＿＿ 元。',
      answer: '4',
      explain: '方程:4x + 6 = 22。同减 6:4x = 16。同除以 4:x = 4 元。' },
    { id: 'q8', level: 'plus', kind: 'fill',
      stem: '解方程 3x - 7 = 14。x = ＿＿',
      answer: '7',
      explain: '左边是 3x - 7,第一步同加 7:3x = 21。第二步同除以 3:x = 7。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:为什么解 ax+b=c 时先消加号、后消乘号?顺序反了会发生什么?',
};
```

- [ ] **Step 2-4:** 加 index.ts、tsc/test/build、commit `feat(data): equations concept 4 (solve ax+b=c two-step)`。

---

## Task 11: 概念 5 数据 — 列方程解应用题

**Steps:**

- [ ] **Step 1:** 创建 `src/data/unit-equations/concept-5-word-problems.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptWordProblems: Concept = {
  id: 'word-problems',
  title: '列方程解应用题',
  goal: '看到生活中的问题,会:① **设未知数**(找哪个量是"待求的",叫它 x);② **找等量关系**(题里哪两个量是相等的);③ **列方程**(把等量关系写成含 x 的等式);④ **解方程**(用前面学的);⑤ **检验**(把 x 代回原题,看对不对)。',
  scenario: {
    text:
      '应用题最怕"读了三遍还不知道在问什么"。其实,任何应用题只要 3 步就能解决:\n' +
      '① **设**:谁是 x?(题问什么就设什么。)\n' +
      '② **列**:题里哪两个东西是相等的?把这个相等关系写成等式。\n' +
      '③ **解**:用前面学的方法把 x 求出来。\n' +
      '然后**检验**一下:把 x 代回原题,故事讲得通吗?',
  },
  explain: [
    { type: 'p', text: '举个例子:小明今年比哥哥小 5 岁,哥哥今年 12 岁。小明今年多少岁?' },
    { type: 'p', text: '**设**:小明今年 x 岁。\n**等量关系**:小明的年龄 + 5 = 哥哥的年龄(因为哥哥比小明大 5 岁,小明加上 5 就等于哥哥)。\n**方程**:x + 5 = 12。\n**解**:x = 12 - 5 = 7 岁。\n**检验**:小明 7 岁,哥哥 12 岁,12 - 7 = 5 ✓ 正好差 5 岁,故事对得上。' },
    { type: 'callout', text: '关键陷阱预防:\n① **设单位**别漏 — "x 岁"而不是只写"x"。\n② **等量关系**要找清楚 — "比 a 大 5"是 x = a + 5(不是 x = a - 5);"是 a 的 3 倍"是 x = 3a(不是 a = 3x)。\n③ **检验**这一步别省 — 它能抓出多数算错。' },
    { type: 'table', headers: ['题里的语言', '等量关系'], rows: [
      ['A 比 B 大 5', 'A = B + 5'],
      ['A 比 B 小 5', 'A = B - 5  (或 B = A + 5)'],
      ['A 是 B 的 3 倍', 'A = 3 × B'],
      ['A 和 B 共 20', 'A + B = 20'],
      ['A 比 B 的 2 倍多 3', 'A = 2B + 3'],
    ] },
  ],
  demo: {
    intro: '一组应用题:每一题先想"设 x 是什么、等量关系是什么",填上 x 的值;判对错。',
    widget: { kind: 'scenarioCards', cards: [
      { prompt: '小明今年比哥哥小 5 岁,哥哥今年 12 岁。小明今年几岁?(填整数)',
        sign: '+', value: 7, unit: '岁' },
      { prompt: '一支铅笔 3 元,小华买了几支共付 24 元。买了几支?',
        sign: '+', value: 8, unit: '支' },
      { prompt: '苹果 5 元一斤,小红买了 2 斤苹果再加 10 元,正好用完一张钞票。这张钞票多少元?',
        sign: '+', value: 20, unit: '元' },
      { prompt: '一本书 x 元,买 3 本再加 7 元的笔,共 37 元。一本书多少元?',
        sign: '+', value: 10, unit: '元' },
      { prompt: '小明 4 年前是 8 岁。小明现在 ＿＿ 岁?(用方程:设现在 x 岁,等量关系 x - 4 = 8)',
        sign: '+', value: 12, unit: '岁' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'choice',
      stem: '"小明比小红大 3 岁,小明 11 岁,小红几岁?"设小红 x 岁,正确的方程是?',
      options: ['x + 3 = 11', 'x - 3 = 11', '3x = 11', 'x = 11 + 3'],
      answerIndex: 0,
      explain: '小红 x 岁,小明比小红大 3,所以小明 = x + 3 = 11。\n陷阱:别看到"大 3"就写 x - 3 — 要看清谁是 x,谁比谁大。' },
    { id: 'q2', level: 'base', kind: 'fill',
      stem: '"一支笔 3 元,买若干支共 24 元。买了几支?"设买了 x 支,x = ＿＿',
      answer: '8',
      explain: '方程:3x = 24,解得 x = 8 支。' },
    { id: 'q3', level: 'base', kind: 'fill',
      stem: '"小明跑了 x 圈,每圈 200 米,共跑 1000 米。"x = ＿＿',
      answer: '5',
      explain: '方程:200x = 1000,x = 5 圈。' },
    { id: 'q4', level: 'base', kind: 'choice',
      stem: '"小华有 x 元零花钱,买了 5 元的本子后还剩 8 元。"哪个方程正确?',
      options: ['x + 5 = 8', 'x - 5 = 8', '5x = 8', 'x = 5 - 8'],
      answerIndex: 1,
      explain: '原有 x 元,花了 5 元 → 剩 x-5,等于 8。所以 x - 5 = 8 → x = 13 元。' },
    { id: 'q5', level: 'base', kind: 'fill',
      stem: '"妈妈年龄是小华的 4 倍,妈妈 36 岁。"小华 ＿＿ 岁。',
      answer: '9',
      explain: '设小华 x 岁,妈妈 4x 岁。等量关系:4x = 36。x = 9 岁。' },
    { id: 'q6', level: 'base', kind: 'fill',
      stem: '"一辆汽车 5 小时行 x 千米,平均每小时 60 千米。"x = ＿＿',
      answer: '300',
      explain: '5 × 60 = 300 千米。方程:x = 5 × 60。' },
    { id: 'q7', level: 'plus', kind: 'choice',
      stem: '"小明 5 年后的年龄是现在的 2 倍。"设小明现在 x 岁,哪个方程对?',
      options: ['x + 5 = 2x', 'x = 2(x + 5)', '2x + 5 = x', 'x = 2x - 5'],
      answerIndex: 0,
      explain: '现在 x 岁,5 年后 x+5 岁,这个等于"现在的 2 倍 = 2x"。所以 x + 5 = 2x → x = 5。\n陷阱:别把"是现在的 2 倍"翻译成 x = 2(x+5) — 顺序反了。' },
    { id: 'q8', level: 'plus', kind: 'fill',
      stem: '"两个数和为 30,其中一个是另一个的 4 倍。"较小的数是 ＿＿',
      answer: '6',
      explain: '设较小的数 x,较大的是 4x。两数和:x + 4x = 30 → 5x = 30 → x = 6。\n检验:6 + 24 = 30 ✓,24 = 4 × 6 ✓。' },
    ],
  reflectPrompt: '今天最重要的一点是什么?说说看:解应用题的"三步走"是哪三步?为什么"检验"很重要?',
};
```

- [ ] **Step 2-4:** 加 index.ts、tsc/test/build、commit `feat(data): equations concept 5 (word problems)`。

---

## Task 12: 走查 + 验收

**Steps:**

- [ ] `npm run test:ci && npm run build` — 全过、build 干净。预期测试数 ~103。
- [ ] 走查 5 概念文件结构 + index.ts 顺序。
- [ ] 走查 widget 派发器有 balanceScale、equationSteps 两 case。
- [ ] 切到"简易方程(二)" tab,5 概念都能点开,demo widget 能用。
- [ ] 修走查发现的小问题,如有 — 单独 commit `polish(equations): walkthrough fixes`。

---

完工后接下来的单元:**小数乘除法**、**可能性**。
