# 可能性单元实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development.

**Goal:** 加第 5 也是最后一个单元「可能性」— 3 概念 + 2 新 widget(Spinner 转盘 + DiceRoller 骰子,都支持多次模拟 + 累计频率柱状图)。

**Architecture:** WidgetSpec 扩 2 kind,2 新 widget,3 concept 数据,加入 course。Widget 内部用 `Math.random` 但可通过可选 prop `_random` 注入(便于测试)。

**Tech Stack:** 同前。

**仓库根:** `/mnt/sda1/分析数据归档/08_数学课纲/`,master。Spec `docs/superpowers/specs/2026-05-13-probability-unit-design.md`。

---

## File Structure

- `src/lib/types.ts` — WidgetSpec 加 `spinner` + `diceRoller`
- `src/widgets/Spinner.tsx` + test — 加权随机转盘 + 累计柱状图
- `src/widgets/DiceRoller.tsx` + test — 骰子 + 累计柱状图
- `src/widgets/Widget.tsx` + test — 加 2 case
- `src/data/unit-probability/` — index + 3 concept files
- `src/data/index.ts` — 加 unitProbability

**9 任务**。

---

## Task 1: WidgetSpec 加 spinner + diceRoller

- [ ] 在 `src/lib/types.ts` WidgetSpec 末尾追加:

```ts
  | { kind: 'spinner';
      sectors: { label: string; color: string; weight: number }[];
      showFrequency?: boolean;
    }
  | { kind: 'diceRoller';
      faces: number;
    };
```

- [ ] tsc + tests + build pass.
- [ ] Commit `feat(types): add spinner + diceRoller kinds`.

---

## Task 2: unit-probability 骨架 + course

- [ ] Create `src/data/unit-probability/index.ts`:

```ts
import type { Unit } from '../../lib/types';
export const unitProbability: Unit = {
  id: 'probability',
  title: '可能性',
  intro: '掷骰子、抓阄、转转盘 — 生活里有很多"结果不确定"的事。这单元学怎么用数学描述这种"不确定" — 多大可能性会出现哪个结果?游戏对每个人是不是公平的?',
  concepts: [],
};
```

- [ ] Modify `src/data/index.ts`: add import + append `unitProbability` to course.units.
- [ ] tsc + tests + build pass.
- [ ] Commit `feat(data): add empty unitProbability to course`.

---

## Task 3: Spinner widget(TDD)

- [ ] Write `src/widgets/Spinner.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Spinner } from './Spinner';

const sectors = [
  { label: '红', color: '#e74c3c', weight: 1 },
  { label: '蓝', color: '#3498db', weight: 1 },
  { label: '绿', color: '#2ecc71', weight: 1 },
  { label: '黄', color: '#f1c40f', weight: 1 },
];

test('显示所有扇区 label', () => {
  render(<Spinner sectors={sectors} />);
  expect(screen.getByText('红')).toBeInTheDocument();
  expect(screen.getByText('绿')).toBeInTheDocument();
});

test('点"转 1 次"后,总次数 +1', async () => {
  render(<Spinner sectors={sectors} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /转 1 次/ }));
  expect(screen.getByTestId('spinner-total')).toHaveTextContent('1');
});

test('点"转 10 次"后,总次数 +10', async () => {
  render(<Spinner sectors={sectors} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /转 10 次/ }));
  expect(screen.getByTestId('spinner-total')).toHaveTextContent('10');
});

test('注入 random=0 → 总是落到第一个扇区(红)', async () => {
  render(<Spinner sectors={sectors} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /转 10 次/ }));
  expect(screen.getByTestId('spinner-count-红')).toHaveTextContent('10');
  expect(screen.getByTestId('spinner-count-蓝')).toHaveTextContent('0');
});

test('⟲ 重头清零', async () => {
  render(<Spinner sectors={sectors} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /转 10 次/ }));
  await userEvent.click(screen.getByRole('button', { name: /⟲|重头/ }));
  expect(screen.getByTestId('spinner-total')).toHaveTextContent('0');
});

test('data-testid="spinner"', () => {
  render(<Spinner sectors={sectors} />);
  expect(screen.getByTestId('spinner')).toBeInTheDocument();
});
```

- [ ] Run → red.

- [ ] Write `src/widgets/Spinner.tsx`:

```tsx
import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'spinner' }>, 'kind'> & {
  _random?: () => number;
};

function sample(sectors: { weight: number }[], rand: number): number {
  const total = sectors.reduce((s, x) => s + x.weight, 0);
  const target = rand * total;
  let acc = 0;
  for (let i = 0; i < sectors.length; i++) {
    acc += sectors[i].weight;
    if (target < acc) return i;
  }
  return sectors.length - 1;
}

export function Spinner({ sectors, showFrequency = true, _random = Math.random }: Props) {
  const [counts, setCounts] = useState<number[]>(() => sectors.map(() => 0));

  const spinN = (n: number) => {
    const next = counts.slice();
    for (let i = 0; i < n; i++) {
      const idx = sample(sectors, _random());
      next[idx] = next[idx] + 1;
    }
    setCounts(next);
  };
  const reset = () => setCounts(sectors.map(() => 0));

  const total = counts.reduce((s, x) => s + x, 0);
  const totalWeight = sectors.reduce((s, x) => s + x.weight, 0);

  // SVG 转盘
  const W = 280, R = 110, CX = W / 2, CY = R + 20;
  let angle = -Math.PI / 2; // 从顶部 12 点钟开始
  const arcs = sectors.map((s, i) => {
    const sweep = (s.weight / totalWeight) * Math.PI * 2;
    const x1 = CX + R * Math.cos(angle), y1 = CY + R * Math.sin(angle);
    angle += sweep;
    const x2 = CX + R * Math.cos(angle), y2 = CY + R * Math.sin(angle);
    const largeArc = sweep > Math.PI ? 1 : 0;
    const path = `M ${CX} ${CY} L ${x1} ${y1} A ${R} ${R} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    const mid = angle - sweep / 2;
    const lx = CX + R * 0.6 * Math.cos(mid), ly = CY + R * 0.6 * Math.sin(mid);
    return { path, color: s.color, lx, ly, label: s.label, count: counts[i] };
  });

  return (
    <div className="widget spinner" data-testid="spinner" style={{ textAlign: 'center' }}>
      <svg viewBox={`0 0 ${W} ${R * 2 + 40}`} style={{ width: '100%', maxWidth: 280, height: 'auto' }} role="img" aria-label="转盘">
        {arcs.map((a, i) => (
          <g key={i}>
            <path d={a.path} fill={a.color} stroke="#fff" strokeWidth="2" opacity={0.85} />
            <text x={a.lx} y={a.ly} textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="700" fill="#fff">{a.label}</text>
          </g>
        ))}
        {/* 指针 */}
        <polygon points={`${CX - 8},${CY - R - 4} ${CX + 8},${CY - R - 4} ${CX},${CY - R + 14}`} fill="#222" />
      </svg>
      <p>已转 <span data-testid="spinner-total" style={{ fontWeight: 700, color: 'var(--accent)' }}>{total}</span> 次</p>
      {showFrequency && total > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0', fontSize: 14 }}>
          {sectors.map((s, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
              <span style={{ width: 12, height: 12, background: s.color, display: 'inline-block', borderRadius: 2 }} />
              <span>{s.label}: <span data-testid={`spinner-count-${s.label}`}>{counts[i]}</span> 次 ({total > 0 ? ((counts[i] / total) * 100).toFixed(0) : 0}%)</span>
            </li>
          ))}
        </ul>
      )}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button onClick={() => spinN(1)}>转 1 次</button>
        <button onClick={() => spinN(10)}>转 10 次</button>
        <button onClick={() => spinN(100)}>转 100 次</button>
        <button onClick={reset}>⟲ 重头</button>
      </div>
    </div>
  );
}
```

- [ ] Run → 6 pass.
- [ ] Tests + build pass.
- [ ] Commit `feat(widgets): add Spinner (weighted wheel with frequency)`.

---

## Task 4: Wire Spinner

- [ ] Add test + import + case to Widget.tsx. Commit `feat(widgets): wire Spinner`.

```tsx
// in Widget.test.tsx:
test('渲染 spinner', () => {
  const spec: WidgetSpec = { kind: 'spinner', sectors: [{ label: '红', color: '#e00', weight: 1 }, { label: '蓝', color: '#00e', weight: 1 }] };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('spinner')).toBeInTheDocument();
});

// in Widget.tsx:
import { Spinner } from './Spinner';
// case:
    case 'spinner':
      return <Spinner {...spec} />;
```

---

## Task 5: DiceRoller widget(TDD)

- [ ] Write `src/widgets/DiceRoller.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DiceRoller } from './DiceRoller';

test('显示骰子(初始未投)', () => {
  render(<DiceRoller faces={6} />);
  expect(screen.getByTestId('dice-roller')).toBeInTheDocument();
});

test('点"投 1 次"后,总次数 +1', async () => {
  render(<DiceRoller faces={6} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /投 1 次/ }));
  expect(screen.getByTestId('dice-total')).toHaveTextContent('1');
});

test('注入 random=0 → 总是投出 1', async () => {
  render(<DiceRoller faces={6} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /投 10 次/ }));
  expect(screen.getByTestId('dice-count-1')).toHaveTextContent('10');
});

test('⟲ 重头清零', async () => {
  render(<DiceRoller faces={6} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /投 10 次/ }));
  await userEvent.click(screen.getByRole('button', { name: /⟲|重头/ }));
  expect(screen.getByTestId('dice-total')).toHaveTextContent('0');
});
```

- [ ] Run → red.

- [ ] Write `src/widgets/DiceRoller.tsx`:

```tsx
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
```

- [ ] Tests pass. Build pass.
- [ ] Commit `feat(widgets): add DiceRoller (die + frequency chart)`.

---

## Task 6: Wire DiceRoller

```tsx
// test:
test('渲染 diceRoller', () => {
  const spec: WidgetSpec = { kind: 'diceRoller', faces: 6 };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('dice-roller')).toBeInTheDocument();
});
// Widget.tsx:
import { DiceRoller } from './DiceRoller';
case 'diceRoller': return <DiceRoller {...spec} />;
```

Commit `feat(widgets): wire DiceRoller`.

---

## Task 7: 概念 1 — 等可能事件 + 分数表示

- [ ] Create `src/data/unit-probability/concept-1-equal-likelihood.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptEqualLikelihood: Concept = {
  id: 'equal-likelihood',
  title: '等可能事件 + 用分数表示可能性',
  goal: '知道"等可能"意思是几种结果出现机会相等;会用分数表示可能性:**P(某结果) = 有利结果数 / 总结果数**。',
  scenario: {
    text:
      '抓阄、抽签、扔硬币、摇骰子 — 这些游戏每个人都接受为"公平",因为每种结果出现的可能性是**一样的**。\n' +
      '这种"一样"在数学里叫"等可能"。今天学怎么用分数把这种可能性写出来。',
  },
  explain: [
    { type: 'p', text: '**等可能**:几种结果中,每种出现的机会都一样。\n例:扔一个标准硬币,正面和反面各 1/2 可能。\n摇一个 6 面骰子,出现 1、2、3、4、5、6 每种各 1/6 可能。' },
    { type: 'p', text: '**怎么算可能性**:用分数。\nP(某结果) = **有利结果数 / 总结果数**。\n例:摇骰子,P(出现 5) = 1/6(只有"5"这一面是有利的,共 6 面)。' },
    { type: 'callout', text: '关键陷阱:**分母不要只数"特殊"的那部分,要数总数**。\n例:袋子里 2 红 3 蓝 5 球。P(抽到红) = 红球数 / 总球数 = 2/(2+3+5) = 2/10 = 1/5。\n别只想"红有 2 个" — 总数得包含所有球。' },
    { type: 'table', headers: ['情景', '有利结果数', '总数', '可能性'], rows: [
      ['扔硬币正面', '1', '2', '1/2'],
      ['骰子出 5', '1', '6', '1/6'],
      ['骰子出偶数', '3(2,4,6)', '6', '3/6 = 1/2'],
      ['袋子 2 红 3 蓝抽到红', '2', '5', '2/5'],
    ] },
  ],
  demo: {
    intro: '转一转下面这个转盘 — 4 个区颜色不同但面积一样大(等可能)。点"转 100 次"看每种颜色出现的次数。',
    widget: { kind: 'spinner', sectors: [
      { label: '红', color: '#e74c3c', weight: 1 },
      { label: '蓝', color: '#3498db', weight: 1 },
      { label: '绿', color: '#2ecc71', weight: 1 },
      { label: '黄', color: '#f1c40f', weight: 1 },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'choice', stem: '一个 6 面标准骰子,投一次,出现 3 的可能性是?',
      options: ['1/3', '1/6', '3/6', '1/2'], answerIndex: 1,
      explain: 'P = 1/6。"3"是 1 种结果,总共 6 种。' },
    { id: 'q2', level: 'base', kind: 'fill', stem: '扔一枚硬币,出现正面的可能性是 ＿＿ 分之 ＿＿',
      answer: '1/2', explain: '正面 1 种,总 2 种(正反),所以 1/2。' },
    { id: 'q3', level: 'base', kind: 'choice', stem: '袋子有 3 红 5 蓝 2 绿。抽一个球,P(红) = ?',
      options: ['1/3', '3/8', '3/10', '3/5'], answerIndex: 2,
      explain: '红 3 个,总 3+5+2=10。P(红) = 3/10。\n陷阱:不要写 3/5 — 那是"红 / 不红"的比,不是概率。' },
    { id: 'q4', level: 'base', kind: 'fill', stem: '一个 6 面骰子,P(出现偶数) = ＿＿ 分之 ＿＿(化简到最简)',
      answer: '1/2', explain: '偶数 = 2、4、6 共 3 个,总 6 个。P = 3/6 = 1/2。' },
    { id: 'q5', level: 'base', kind: 'truefalse', stem: '"扔硬币 10 次,正面一定出现 5 次。"对还是错?',
      answer: false,
      explain: '错!10 次硬币,**理论可能性**是各 5 次,但**实际**可能 4-6 都正常,也可能 3-7。\n下一节专门讲"实际频率"和"理论可能性"的关系。' },
    { id: 'q6', level: 'base', kind: 'choice', stem: '一个袋子全是红球,抽一个,P(红)=?',
      options: ['0', '1/2', '1', '不能算'], answerIndex: 2,
      explain: '全是红 → 抽中红是"必然事件",P=1(100% 一定出现)。' },
    { id: 'q7', level: 'plus', kind: 'fill', stem: '一个 8 面骰子(1-8),P(出现大于 5 的数) = ＿＿/＿＿',
      answer: '3/8', explain: '大于 5 = {6, 7, 8} 共 3 个,总 8 个。P = 3/8。' },
    { id: 'q8', level: 'plus', kind: 'choice', stem: '一个袋子里 6 红 4 蓝。摸一个红的可能性是?',
      options: ['6/4', '4/6', '6/10', '4/10'], answerIndex: 2,
      explain: '总 10 个,红 6 个,P(红) = 6/10 = 3/5。' },
    ],
  reflectPrompt: '今天最重要的一点是什么?说说看:"等可能"是什么意思?分数怎么算 — 分母是什么?',
};
```

- [ ] Add to index, tsc + tests + build. Commit `feat(data): probability concept 1 (equal likelihood)`.

---

## Task 8: 概念 2 — 实验频率 vs 理论可能性

- [ ] Create `src/data/unit-probability/concept-2-frequency.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptFrequency: Concept = {
  id: 'frequency-vs-probability',
  title: '实验频率与可能性的关系',
  goal: '理解:**做几次实验**和**理论可能性**的区别 — 扔 10 次硬币不一定 5 正 5 反,但**扔 1000 次**会越来越接近一半一半。次数越多,频率越接近可能性。',
  scenario: {
    text:
      '小明说:"扔一枚硬币 10 次,我猜正面 5 次。"实际扔完一数:7 正 3 反。小明骂这枚硬币"作弊"。真是作弊吗?\n' +
      '其实,**单次实验的频率**和**理论可能性**不是一回事。10 次太少,频率上下波动很正常。我们看看转盘转上 100 次会怎样。',
  },
  explain: [
    { type: 'p', text: '**理论可能性**:用算的,如硬币 P(正)=1/2,骰子 P(任一面)=1/6。' },
    { type: 'p', text: '**实验频率**:实际做实验得到的比例。\n频率 = 某结果出现次数 / 总次数。' },
    { type: 'callout', text: '关键直觉:**做的次数越多,频率越接近理论可能性**。\n这叫"大数定律"。次数少时(10 次),频率波动很大;次数多时(1000 次),频率非常接近理论值。' },
    { type: 'p', text: '所以判断一个硬币"作弊"不能只看 10 次的结果。要看 100 次、1000 次的累计频率 — 如果一直偏离 1/2,才有理由怀疑。' },
    { type: 'table', headers: ['扔硬币次数', '理论 P(正)', '可能出现的实际正面数'], rows: [
      ['10 次', '1/2 → 期望 5 次', '3-7 都正常,2 或 8 也不算稀奇'],
      ['100 次', '1/2 → 期望 50', '40-60 都正常'],
      ['1000 次', '1/2 → 期望 500', '470-530 很正常,偏离会越来越小'],
      ['10000 次', '1/2 → 期望 5000', '4900-5100 非常正常,偏离 1% 内'],
    ] },
  ],
  demo: {
    intro: '试试:先点"转 10 次",看每种颜色的频率;再点"转 100 次",再点几次;最后看看频率怎么趋于 25%(每种颜色 1/4)。次数越多,频率越接近理论值。',
    widget: { kind: 'spinner', sectors: [
      { label: '红', color: '#e74c3c', weight: 1 },
      { label: '蓝', color: '#3498db', weight: 1 },
      { label: '绿', color: '#2ecc71', weight: 1 },
      { label: '黄', color: '#f1c40f', weight: 1 },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'choice', stem: '扔硬币 10 次,出现 6 正 4 反。这枚硬币是否作弊?',
      options: ['作弊,正反不对称', '不能说作弊,10 次太少波动大', '一定作弊,正多反少', '一定不作弊'],
      answerIndex: 1, explain: '10 次太少。理论 5 正 5 反,但 6-4 完全在正常波动范围内。' },
    { id: 'q2', level: 'base', kind: 'truefalse', stem: '"扔的次数越多,实际频率越接近理论可能性。"对吗?',
      answer: true, explain: '对。这就是大数定律的直觉。' },
    { id: 'q3', level: 'base', kind: 'choice', stem: '一个 6 面标准骰子,投 6 次,出现 1 的次数最可能是?',
      options: ['一定 1 次', '0-3 次都正常,期望 1 次', '一定 0 次', '一定 6 次'],
      answerIndex: 1, explain: '理论期望 1 次(6 × 1/6 = 1),但 6 次太少,0-3 都常见。' },
    { id: 'q4', level: 'base', kind: 'fill', stem: '一个转盘有 4 个相等扇区(红蓝绿黄)。转 200 次,理论上"红"应出现 ＿＿ 次',
      answer: '50', explain: 'P(红) = 1/4,200 × 1/4 = 50 次(理论期望)。' },
    { id: 'q5', level: 'base', kind: 'truefalse', stem: '"扔硬币 100 次,正面一定出现 50 次。"对吗?',
      answer: false, explain: '错。理论期望 50,但实际可能 40-60 都很正常。' },
    { id: 'q6', level: 'base', kind: 'fill', stem: '掷一个 6 面骰子 600 次,理论上出现"3"的次数大约是 ＿＿',
      answer: '100', explain: 'P(3) = 1/6,600 × 1/6 = 100 次。' },
    { id: 'q7', level: 'plus', kind: 'choice', stem: '一个袋子里有 1 红 9 蓝。摸 100 次(每次摸完放回),理论上红出现的次数是?',
      options: ['1', '9', '10', '50'],
      answerIndex: 2, explain: 'P(红) = 1/10,100 × 1/10 = 10 次。' },
    { id: 'q8', level: 'plus', kind: 'truefalse', stem: '"实验做得越多,频率越接近理论值,所以做 1 万次的话,正反两面会精确各出现 5000 次。"对吗?',
      answer: false, explain: '错。1 万次,频率会**非常接近** 5000(可能 4970-5030),但极少会精确 5000。\n"接近"和"精确等于"是两回事 — 频率永远是接近,不会突然精确收敛。' },
    ],
  reflectPrompt: '今天最重要的一点是什么?说说看:为什么不能看 10 次就判断一枚硬币"作弊"?次数越多,实际频率会怎么变?',
};
```

- [ ] Add to index, tsc + tests + build. Commit `feat(data): probability concept 2 (frequency vs probability)`.

---

## Task 9: 概念 3 — 游戏公平

- [ ] Create `src/data/unit-probability/concept-3-fair-game.ts`:

```ts
import type { Concept } from '../../lib/types';

export const conceptFairGame: Concept = {
  id: 'fair-game',
  title: '游戏公平不公平?',
  goal: '会判断一个游戏对参与者**公平不公平**:公平 ↔ **每个人获胜的可能性相等**。',
  scenario: {
    text:
      '小明跟小红玩这个游戏:摇一个 6 面骰子,出现 1-3 小明赢,出现 4-6 小红赢。\n' +
      '这个游戏公平吗?— 小明赢的可能性 P(小明) = 3/6 = 1/2;小红赢的可能性 P(小红) = 3/6 = 1/2。两人一样 → **公平**。\n' +
      '如果改成"出现 1-4 小明赢,5-6 小红赢" — 小明 4/6,小红 2/6,不平等 → **不公平**,对小红不利。',
  },
  explain: [
    { type: 'p', text: '**判定游戏公平的方法**:\n① 列出每个人获胜对应的"有利结果"\n② 算各自的可能性(分数)\n③ 比较 — 相等就公平,不等就不公平' },
    { type: 'callout', text: '设计公平游戏的关键:**把所有可能结果分给参与者,分得尽量平均**。\n例:6 面骰子,2 人玩 — 各占 3 面就公平;3 人玩 — 各占 2 面就公平;4 人玩 — 不能平分 6 面,设计时要小心(可能要换工具或加规则)。' },
    { type: 'p', text: '反过来想:**如果一个游戏不公平,你能怎么改让它公平?**\n例:袋子 4 红 2 蓝,A 摸到红赢,B 摸到蓝赢 — 4/6 vs 2/6 不公平。让它公平的办法 — 改成 3 红 3 蓝;或者让 B 加一些规则(摸到蓝再多一分)。' },
  ],
  demo: {
    intro: '试试这个**不公平**的转盘 — 红扇区比其他大得多。转 100 次,看看红出现得多频繁。这就是不公平游戏的样子。',
    widget: { kind: 'spinner', sectors: [
      { label: '红(大区)', color: '#e74c3c', weight: 4 },
      { label: '蓝', color: '#3498db', weight: 1 },
      { label: '绿', color: '#2ecc71', weight: 1 },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'choice', stem: '摇 6 面骰子,出 1-3 A 赢,出 4-6 B 赢。游戏公平吗?',
      options: ['公平', '不公平,A 占优', '不公平,B 占优', '不能判断'],
      answerIndex: 0, explain: 'P(A) = 3/6 = 1/2,P(B) = 3/6 = 1/2 → 公平。' },
    { id: 'q2', level: 'base', kind: 'choice', stem: '袋子 4 红 2 蓝,摸到红 A 赢,摸到蓝 B 赢。公平吗?',
      options: ['公平', '不公平,A 占优(4/6 vs 2/6)', '不公平,B 占优', '说不准'],
      answerIndex: 1, explain: 'P(A) = 4/6 = 2/3,P(B) = 2/6 = 1/3。A 远占优 → 不公平。' },
    { id: 'q3', level: 'base', kind: 'truefalse', stem: '"游戏公平就是双方获胜次数完全相等。"对吗?',
      answer: false, explain: '错。公平指**可能性**(理论)相等,不是**实际次数**完全相等。实际次数会上下波动。' },
    { id: 'q4', level: 'base', kind: 'fill', stem: '6 面骰子游戏,3 个人玩,要公平。每个人应该分到 ＿＿ 个数字',
      answer: '2', explain: '6 ÷ 3 = 2,每人 2 个数字才公平。' },
    { id: 'q5', level: 'base', kind: 'choice', stem: '袋子 3 红 3 蓝,改成什么后变得对蓝不利?',
      options: ['再加 2 红', '再加 2 蓝', '拿掉 1 蓝改成 3 红 2 蓝', 'A 和 C 都让蓝更不利'],
      answerIndex: 3, explain: '加红或减蓝都让红比例增大、蓝比例减小,蓝更不利。' },
    { id: 'q6', level: 'base', kind: 'truefalse', stem: '"4 个人玩 6 面骰子游戏,不可能完全公平(因为 6 不能被 4 整除)。"对吗?',
      answer: true, explain: '对。6 ÷ 4 = 1.5,没法把 6 个数字平均分给 4 个人。要做公平游戏只能换工具(比如用 12 面骰子,每人 3 个数字)。' },
    { id: 'q7', level: 'plus', kind: 'fill', stem: '袋子里有 8 个球。要让 A 和 B 两人玩"摸球" 游戏公平,A 摸某种颜色赢、B 摸另一种颜色赢,两种球各 ＿＿ 个',
      answer: '4', explain: '总 8 个 ÷ 2 人 = 各 4 个 → 公平。' },
    { id: 'q8', level: 'plus', kind: 'choice', stem: '转盘 4 块:红占一半、蓝/绿/黄各占六分之一(1/6 各)。这个游戏对哪些人不公平?',
      options: [
        '只有红选手占优,蓝绿黄都吃亏',
        '蓝选手占优',
        '完全公平',
        '黄选手占优',
      ],
      answerIndex: 0,
      explain: '红 1/2 = 3/6,蓝 1/6,绿 1/6,黄 1/6。红比其他每个都大 3 倍,严重不公平。' },
    ],
  reflectPrompt: '今天最重要的一点是什么?说说看:怎么判断一个游戏公平?如果发现不公平,有什么办法改?',
};
```

- [ ] Add to index. tsc + tests + build. Commit `feat(data): probability concept 3 (fair game) + complete unit`.

---

完工后跑 final 走查 — 不需要单独 Task,直接验证 `npm run test:ci && npm run build` 全过、5 单元都能在 UnitTabs 切换。
