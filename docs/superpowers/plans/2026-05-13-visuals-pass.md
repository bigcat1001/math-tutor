# 视觉层(插图 + widget 顺滑动画)实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在已建成的「正负数初步」5 概念交互单元上,新增 6 张内联 SVG 插图(分布在 5 个概念的讲解段里)+ 5 个 widget 的顺滑过渡动画,不动现有交互逻辑、不破坏现有 54 个测试。

**Architecture:** 加 4 个新 `ExplainBlock` 变体(`directionPair` / `thermometerMini` / `numberLineMini` / `altitudeMini`),由 4 个新的 `src/components/figures/` 下的纯 SVG 组件渲染,`ExplainSection` 派发;5 个 widget 各加少量 CSS / 一处小重构(电梯把 🛗 抠成独立"小车"以便平滑滑动);MoneyLedger 用一个新的 `useAnimatedNumber` hook 做余额 count-up。不引动画库,纯 CSS + 一个 RAF hook。

**Tech Stack:** React 19, TypeScript, Vite 8, Vitest 4 + @testing-library/react(jsdom),内联 SVG。

**Upstream:** 设计 spec 在 `docs/superpowers/specs/2026-05-13-visuals-pass-design.md`,M1/M2 计划在 `docs/superpowers/plans/2026-05-13-math-tutor-pilot.md`。

**仓库根:** `/mnt/sda1/分析数据归档/08_数学课纲/`(已是 git 仓库,`main` 分支)。

---

## File Structure

| 文件 | 职责 | 新/改 |
|------|------|-------|
| `src/lib/types.ts` | `ExplainBlock` 联合加 4 个变体 + 2 个辅助类型(`DirectionEnd` / `NumberLineMark`) | 改 |
| `src/lib/useAnimatedNumber.ts` | 一个 React hook,目标值变化时用 `requestAnimationFrame` 在指定毫秒内缓动到目标 | 新 |
| `src/lib/useAnimatedNumber.test.ts` | hook 测试 | 新 |
| `src/components/figures/DirectionPair.tsx` | 反方向对插图(概念 1) | 新 |
| `src/components/figures/DirectionPair.test.tsx` | smoke 测试 | 新 |
| `src/components/figures/ThermometerMini.tsx` | 温度计零度线插图(概念 2) | 新 |
| `src/components/figures/ThermometerMini.test.tsx` | smoke 测试 | 新 |
| `src/components/figures/NumberLineMini.tsx` | 参数化数轴插图(概念 3 两处 + 概念 4) | 新 |
| `src/components/figures/NumberLineMini.test.tsx` | smoke 测试 | 新 |
| `src/components/figures/AltitudeMini.tsx` | 海拔剖面插图(概念 5) | 新 |
| `src/components/figures/AltitudeMini.test.tsx` | smoke 测试 | 新 |
| `src/components/ExplainSection.tsx` | switch 加 4 个新 case | 改 |
| `src/components/ExplainSection.test.tsx` | 加 4 个派发测试 | 改 |
| `src/widgets/MoneyLedger.tsx` | 用 `useAnimatedNumber` 包余额数字 | 改 |
| `src/widgets/MoneyLedger.test.tsx` | 把 4 个现有断言改成 `await waitFor` 等动画收尾 | 改 |
| `src/widgets/Thermometer.tsx` | `.mercury` 加 CSS height transition | 改 |
| `src/widgets/ElevatorFloors.tsx` | 把 🛗 从按钮文字里抠出来,改成独立 `.elevator-car` 绝对定位元素,`top` 加 CSS transition | 改 |
| `src/widgets/NumberLine.tsx` | `<circle>` 加 `style={{ transition: 'cx 200ms ease-out' }}` | 改 |
| `src/widgets/ScenarioCards.tsx` | 当前卡 `<div className="card">` 加 `key={idx}` + CSS keyframes 入场 | 改 |
| `src/styles.css` | 加 `.figure` 基类、`.elevator-car` 定位、`@keyframes slide-in-right` 等 | 改 |
| `src/data/unit-negatives/concept-1-why-negatives.ts` | `explain` 数组插入 1 个 `directionPair` 块 | 改 |
| `src/data/unit-negatives/concept-2-read-write.ts` | `explain` 数组插入 1 个 `thermometerMini` 块 | 改 |
| `src/data/unit-negatives/concept-3-number-line.ts` | `explain` 数组插入 2 个 `numberLineMini` 块 | 改 |
| `src/data/unit-negatives/concept-4-compare.ts` | `explain` 数组插入 1 个 `numberLineMini` 块 | 改 |
| `src/data/unit-negatives/concept-5-apply.ts` | `explain` 数组插入 1 个 `altitudeMini` 块 | 改 |

**总计 15 个任务**(下文)。新加 11 个文件 / 改 14 个文件。预期测试数从 54 涨到 ~62。

**注:** Spec 里原本提到的 `showOriginRequirements: boolean` 标志在本计划里**已合并进 `connectors`**(把"一格 = 单位长度"用一个 connector 表示),这样 type 更简单、渲染器更统一。

---

## Task 1: 扩展 `ExplainBlock` 类型 — 加 4 个新变体

**Files:**
- Modify: `src/lib/types.ts`

**Steps:**

- [ ] **Step 1: 改 `src/lib/types.ts`,在 `ExplainBlock` 联合最后追加 4 个新变体,并在 `ExplainBlock` 上方加 2 个辅助 type alias**

在 `export type ExplainBlock =` 联合最后(`{ type: 'table'; ... }` 之后)追加 4 个新成员,并在 `ExplainBlock` 上方加 2 个辅助类型。**完整修改后的 `ExplainBlock` 区域看起来应该是:**

```ts
// 辅助类型:方向终端、数轴标记
export type DirectionEnd = { arrowText?: string; label: string; tone: 'pos' | 'neg' | 'neutral' };
export type NumberLineMark = { value: number; label?: string; tone?: 'pos' | 'neg' | 'neutral' };

// 一个讲解块:普通段落 / 高亮提醒框 / 表格 / 4 种小插图
export type ExplainBlock =
  | { type: 'p'; text: string }
  | { type: 'callout'; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'directionPair'; centerLabel: string; left: DirectionEnd; right: DirectionEnd }
  | { type: 'thermometerMini'; min: number; max: number; aboveLabel?: string; belowLabel?: string; zeroNote?: string }
  | { type: 'numberLineMini'; min: number; max: number; step?: number; marks: NumberLineMark[]; connectors?: { from: number; to: number; label?: string }[]; directionLabels?: { left?: string; right?: string } }
  | { type: 'altitudeMini'; items: { value: number; label: string; shape: 'peak' | 'basin' | 'flat' }[]; seaLevelLabel?: string };
```

- [ ] **Step 2: 验证编译干净**

Run: `npx tsc -b`
Expected: 无输出、无错误。

- [ ] **Step 3: 验证测试还过(联合扩了,现有 `ExplainSection` 的 switch 暂时不处理新 case 也 OK,因为还没数据用)**

Run: `npm run test:ci`
Expected: 54/54 通过。

- [ ] **Step 4: 提交**

```bash
cd "/mnt/sda1/分析数据归档/08_数学课纲"
git add -A && git commit -m "feat(types): add 4 figure variants to ExplainBlock union"
```

---

## Task 2: `useAnimatedNumber` hook — 数字 count-up 动画

**Files:**
- Create: `src/lib/useAnimatedNumber.ts`
- Create: `src/lib/useAnimatedNumber.test.ts`

**Steps:**

- [ ] **Step 1: 写失败测试 `src/lib/useAnimatedNumber.test.ts`**

```ts
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAnimatedNumber } from './useAnimatedNumber';

test('初始值等于 target', () => {
  const { result } = renderHook(({ target }) => useAnimatedNumber(target, 100), { initialProps: { target: 0 } });
  expect(result.current).toBe(0);
});

test('target 改变后,值最终收敛到新 target', async () => {
  const { result, rerender } = renderHook(({ target }) => useAnimatedNumber(target, 80), { initialProps: { target: 0 } });
  rerender({ target: 50 });
  await waitFor(() => expect(result.current).toBeCloseTo(50, 1), { timeout: 1000 });
});

test('动画途中,值在 from 和 target 之间', async () => {
  const { result, rerender } = renderHook(({ target }) => useAnimatedNumber(target, 200), { initialProps: { target: 0 } });
  rerender({ target: 100 });
  // 立刻读一帧:可能还是 0,也可能已经迈了一步,但应该在 [0, 100] 之间
  await waitFor(() => expect(result.current).toBeGreaterThan(0));
  expect(result.current).toBeLessThanOrEqual(100);
  await waitFor(() => expect(result.current).toBeCloseTo(100, 1), { timeout: 1000 });
});

test('连续切换 target 时,新动画从当前值开始(不会跳回 0)', async () => {
  const { result, rerender } = renderHook(({ target }) => useAnimatedNumber(target, 60), { initialProps: { target: 0 } });
  rerender({ target: 100 });
  await waitFor(() => expect(result.current).toBeCloseTo(100, 1), { timeout: 1000 });
  rerender({ target: 50 });
  // 这里值应该从 100 缓动到 50,不会突然回 0
  expect(result.current).toBeGreaterThanOrEqual(50);
  await waitFor(() => expect(result.current).toBeCloseTo(50, 1), { timeout: 1000 });
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/lib/useAnimatedNumber.test.ts`
Expected: FAIL(模块不存在)。

- [ ] **Step 3: 写实现 `src/lib/useAnimatedNumber.ts`**

```ts
import { useEffect, useRef, useState } from 'react';

/** 当 target 变化时,在 durationMs 毫秒内用 ease-out 把返回值平滑滑到 target。SSR / jsdom 安全。 */
export function useAnimatedNumber(target: number, durationMs = 400): number {
  const [value, setValue] = useState<number>(target);
  const fromRef = useRef<number>(target);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    // target 变了:从当前显示值缓动到新 target
    fromRef.current = value;
    const from = fromRef.current;
    const to = target;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / Math.max(1, durationMs));
      // ease-out cubic
      const eased = 1 - Math.pow(1 - p, 3);
      const next = from + (to - from) * eased;
      setValue(next);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs]); // 故意不依赖 value:value 的更新由 RAF 内部驱动,不该重启动画

  return value;
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/lib/useAnimatedNumber.test.ts`
Expected: 4 passed。

- [ ] **Step 5: 跑完整套件 + build 确认无回归**

Run: `npm run test:ci && npm run build`
Expected: 全过,build 干净。

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat(lib): add useAnimatedNumber RAF-based count-up hook"
```

---

## Task 3: `DirectionPair` figure(概念 1 用)

**Files:**
- Create: `src/components/figures/DirectionPair.tsx`
- Create: `src/components/figures/DirectionPair.test.tsx`

**Steps:**

- [ ] **Step 1: 写失败测试 `src/components/figures/DirectionPair.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import { DirectionPair } from './DirectionPair';

test('渲染中心 label、左右两端 label、可选的箭头文字', () => {
  render(<DirectionPair
    centerLabel="原来的钱"
    left={{ arrowText: '← 出', label: '取出', tone: 'neg' }}
    right={{ arrowText: '进 →', label: '存入', tone: 'pos' }}
  />);
  expect(screen.getByText('原来的钱')).toBeInTheDocument();
  expect(screen.getByText('取出')).toBeInTheDocument();
  expect(screen.getByText('存入')).toBeInTheDocument();
  expect(screen.getByText('← 出')).toBeInTheDocument();
  expect(screen.getByText('进 →')).toBeInTheDocument();
});

test('有 data-testid="figure-directionPair" 容器', () => {
  render(<DirectionPair centerLabel="0" left={{ label: 'A', tone: 'neg' }} right={{ label: 'B', tone: 'pos' }} />);
  expect(screen.getByTestId('figure-directionPair')).toBeInTheDocument();
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/components/figures/DirectionPair.test.tsx`
Expected: FAIL。

- [ ] **Step 3: 写实现 `src/components/figures/DirectionPair.tsx`**

```tsx
import type { ExplainBlock, DirectionEnd } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'directionPair' }>, 'type'>;

const toneColor: Record<'pos' | 'neg' | 'neutral', string> = {
  pos: 'var(--accent)',
  neg: 'var(--warn)',
  neutral: 'var(--muted)',
};

export function DirectionPair({ centerLabel, left, right }: Props) {
  return (
    <div className="figure figure-direction-pair" data-testid="figure-directionPair">
      <svg viewBox="0 0 360 110" role="img" aria-label={`成对反方向: ${left.label} 与 ${right.label}`}
           style={{ width: '100%', maxWidth: 360, height: 'auto', display: 'block', margin: '0 auto' }}>
        <defs>
          <marker id="dp-arr-right" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill={toneColor[right.tone]} />
          </marker>
          <marker id="dp-arr-left" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
            <path d="M10,0 L0,5 L10,10 z" fill={toneColor[left.tone]} />
          </marker>
        </defs>
        {/* 左箭头(从中心出发指向左) */}
        <line x1="180" y1="55" x2="60" y2="55" stroke={toneColor[left.tone]} strokeWidth="2" markerEnd="url(#dp-arr-left)" />
        {/* 右箭头 */}
        <line x1="180" y1="55" x2="300" y2="55" stroke={toneColor[right.tone]} strokeWidth="2" markerEnd="url(#dp-arr-right)" />
        {/* 中心节点 */}
        <circle cx="180" cy="55" r="9" fill="var(--card)" stroke="#444" strokeWidth="1.5" />
        <text x="180" y="59" textAnchor="middle" fontSize="11" fontWeight="700" fill="#222">0</text>
        <text x="180" y="84" textAnchor="middle" fontSize="11" fill="var(--muted)">{centerLabel}</text>
        {/* 箭头文字 */}
        {left.arrowText && <text x="115" y="46" textAnchor="middle" fontSize="11" fill={toneColor[left.tone]}>{left.arrowText}</text>}
        {right.arrowText && <text x="245" y="46" textAnchor="middle" fontSize="11" fill={toneColor[right.tone]}>{right.arrowText}</text>}
        {/* 两端 label */}
        <text x="60" y="84" textAnchor="middle" fontSize="12" fill={toneColor[left.tone]} fontWeight="700">{left.label}</text>
        <text x="300" y="84" textAnchor="middle" fontSize="12" fill={toneColor[right.tone]} fontWeight="700">{right.label}</text>
      </svg>
    </div>
  );
}

// 帮 TypeScript 不报"未使用的导入":显式标记 DirectionEnd 类型可见
type _ = DirectionEnd;
```

注: 末尾的 `type _ = DirectionEnd;` 是为了避免 `verbatimModuleSyntax` + `noUnusedLocals` 下"导入了但没用"。如果 TS 不报错就不用加;先写不加,挂了再加。

- [ ] **Step 4: 跑测试确认通过 + 编译干净**

Run: `npx vitest run src/components/figures/DirectionPair.test.tsx && npx tsc -b`
Expected: 2 passed,tsc 干净。

- [ ] **Step 5: 跑完整套件 + build**

Run: `npm run test:ci && npm run build`
Expected: 56/56,build 干净。

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat(figures): add DirectionPair SVG (opposite directions illustration)"
```

---

## Task 4: `ThermometerMini` figure(概念 2 用)

**Files:**
- Create: `src/components/figures/ThermometerMini.tsx`
- Create: `src/components/figures/ThermometerMini.test.tsx`

**Steps:**

- [ ] **Step 1: 写失败测试**

```tsx
import { render, screen } from '@testing-library/react';
import { ThermometerMini } from './ThermometerMini';

test('渲染 aboveLabel、belowLabel、zeroNote 和 0℃ 文字', () => {
  render(<ThermometerMini
    min={-20} max={40}
    aboveLabel="零上(正数)"
    belowLabel="零下(负数)"
    zeroNote="0℃ — 既不正也不负"
  />);
  expect(screen.getByText(/零上\(正数\)/)).toBeInTheDocument();
  expect(screen.getByText(/零下\(负数\)/)).toBeInTheDocument();
  expect(screen.getByText(/既不正也不负/)).toBeInTheDocument();
  expect(screen.getByText('0℃')).toBeInTheDocument();
});

test('有 data-testid="figure-thermometerMini"', () => {
  render(<ThermometerMini min={-10} max={10} />);
  expect(screen.getByTestId('figure-thermometerMini')).toBeInTheDocument();
});

test('aboveLabel/belowLabel 有默认值', () => {
  render(<ThermometerMini min={-10} max={10} />);
  expect(screen.getByText(/零上.*正数/)).toBeInTheDocument();
  expect(screen.getByText(/零下.*负数/)).toBeInTheDocument();
});
```

- [ ] **Step 2: 跑确认失败**

Run: `npx vitest run src/components/figures/ThermometerMini.test.tsx`
Expected: FAIL。

- [ ] **Step 3: 写实现**

```tsx
import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'thermometerMini' }>, 'type'>;

export function ThermometerMini({ min, max, aboveLabel = '零上(正数)', belowLabel = '零下(负数)', zeroNote }: Props) {
  const zeroPct = ((0 - min) / (max - min)) * 100; // 距底部的高度百分比
  return (
    <div className="figure figure-thermometer-mini" data-testid="figure-thermometerMini"
         style={{ display: 'flex', gap: 16, alignItems: 'stretch', maxWidth: 360, margin: '0 auto' }}>
      <div style={{ position: 'relative', width: 50, height: 180, background: '#f4f4f0', borderRadius: 25, border: '2px solid var(--line)', flexShrink: 0 }}>
        {/* 上方(正数)淡绿带 */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: `${zeroPct}%`, top: 0, background: 'rgba(47,125,79,0.10)', borderRadius: '23px 23px 0 0' }} />
        {/* 下方(负数)淡红带 */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${zeroPct}%`, background: 'rgba(192,57,43,0.10)', borderRadius: '0 0 23px 23px' }} />
        {/* 0℃ 粗分界线 */}
        <div style={{ position: 'absolute', left: -6, right: -6, bottom: `${zeroPct}%`, height: 2, background: '#333', transform: 'translateY(50%)' }} />
        <span style={{ position: 'absolute', left: 'calc(100% + 8px)', bottom: `${zeroPct}%`, transform: 'translateY(50%)', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', color: '#333' }}>0℃</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 13, color: 'var(--muted)', flex: 1, paddingLeft: 36 }}>
        <div style={{ color: 'var(--accent)', fontWeight: 700 }}>↑ {aboveLabel}</div>
        {zeroNote && <div style={{ fontStyle: 'italic', fontSize: 12, color: '#444', textAlign: 'center' }}>{zeroNote}</div>}
        <div style={{ color: 'var(--warn)', fontWeight: 700 }}>↓ {belowLabel}</div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 跑测试 + tsc**

Run: `npx vitest run src/components/figures/ThermometerMini.test.tsx && npx tsc -b`
Expected: 3 passed,tsc 干净。

- [ ] **Step 5: 跑完整套件 + build**

Run: `npm run test:ci && npm run build`
Expected: 59/59,build 干净。

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat(figures): add ThermometerMini SVG (zero-line divider illustration)"
```

---

## Task 5: `NumberLineMini` figure(概念 3 两处 + 概念 4 共用)

**Files:**
- Create: `src/components/figures/NumberLineMini.tsx`
- Create: `src/components/figures/NumberLineMini.test.tsx`

**Steps:**

- [ ] **Step 1: 写失败测试**

```tsx
import { render, screen } from '@testing-library/react';
import { NumberLineMini } from './NumberLineMini';

test('画出 ticks(从 min 到 max 每 step 一格)', () => {
  render(<NumberLineMini min={-2} max={2} marks={[]} />);
  // 5 个 tick label: -2 -1 0 1 2
  ['-2', '-1', '0', '1', '2'].forEach((v) => expect(screen.getByText(v)).toBeInTheDocument());
});

test('marks 渲染:label 出现,圆点用对应 tone 颜色(粗略 — 看到 label 即可)', () => {
  render(<NumberLineMini min={-4} max={4} marks={[
    { value: -3, label: '-3 这里', tone: 'neg' },
    { value: 3,  label: '3 这里',  tone: 'pos' },
  ]} />);
  expect(screen.getByText('-3 这里')).toBeInTheDocument();
  expect(screen.getByText('3 这里')).toBeInTheDocument();
});

test('connectors 渲染:label 出现', () => {
  render(<NumberLineMini min={-4} max={4} marks={[]} connectors={[
    { from: 0, to: -3, label: '3 格' },
    { from: 0, to:  3, label: '3 格' },
  ]} />);
  const labels = screen.getAllByText('3 格');
  expect(labels.length).toBe(2);
});

test('directionLabels 渲染', () => {
  render(<NumberLineMini min={-5} max={5} marks={[]} directionLabels={{ left: '← 更小', right: '更大 →' }} />);
  expect(screen.getByText('← 更小')).toBeInTheDocument();
  expect(screen.getByText('更大 →')).toBeInTheDocument();
});

test('有 data-testid="figure-numberLineMini"', () => {
  render(<NumberLineMini min={-1} max={1} marks={[]} />);
  expect(screen.getByTestId('figure-numberLineMini')).toBeInTheDocument();
});
```

- [ ] **Step 2: 跑确认失败**

Run: `npx vitest run src/components/figures/NumberLineMini.test.tsx`
Expected: FAIL。

- [ ] **Step 3: 写实现**

```tsx
import type { ExplainBlock, NumberLineMark } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'numberLineMini' }>, 'type'>;

const toneColor: Record<'pos' | 'neg' | 'neutral', string> = {
  pos: 'var(--accent)',
  neg: 'var(--warn)',
  neutral: '#444',
};

const W = 360, PAD = 24, Y = 60;
const X0 = PAD, X1 = W - PAD;

export function NumberLineMini({ min, max, step = 1, marks, connectors, directionLabels }: Props) {
  const toX = (v: number) => X0 + ((v - min) / (max - min)) * (X1 - X0);
  const ticks: number[] = [];
  for (let v = min; v <= max; v += step) ticks.push(v);

  return (
    <div className="figure figure-number-line-mini" data-testid="figure-numberLineMini">
      <svg viewBox={`0 0 ${W} 120`} role="img" aria-label="数轴示意"
           style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }}>
        <defs>
          <marker id="nlm-arr-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="#888" />
          </marker>
          <marker id="nlm-arr-l" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M10,0 L0,5 L10,10 z" fill="#888" />
          </marker>
        </defs>
        {/* direction labels (axis 上方两端) */}
        {directionLabels?.left  && <text x={X0} y={Y - 22} fontSize="11" fill="var(--warn)" fontWeight="700">{directionLabels.left}</text>}
        {directionLabels?.right && <text x={X1} y={Y - 22} fontSize="11" fill="var(--accent)" fontWeight="700" textAnchor="end">{directionLabels.right}</text>}
        {/* 轴 */}
        <line x1={X0} y1={Y} x2={X1} y2={Y} stroke="#888" strokeWidth="1.5" markerEnd="url(#nlm-arr-r)" markerStart="url(#nlm-arr-l)" />
        {/* connectors(画在 axis 上方,带 label) */}
        {connectors?.map((c, i) => {
          const xa = toX(c.from), xb = toX(c.to);
          const midX = (xa + xb) / 2;
          return (
            <g key={`c${i}`}>
              <path d={`M${xa},${Y - 6} L${xa},${Y - 12} L${xb},${Y - 12} L${xb},${Y - 6}`} stroke="#aaa" strokeDasharray="3,3" fill="none" />
              {c.label && <text x={midX} y={Y - 16} textAnchor="middle" fontSize="11" fill="#555">{c.label}</text>}
            </g>
          );
        })}
        {/* ticks + tick label */}
        {ticks.map((v) => {
          const x = toX(v);
          const isOrigin = v === 0;
          const markTone = marks.find((m) => m.value === v)?.tone;
          return (
            <g key={`t${v}`}>
              <line x1={x} y1={Y - (isOrigin ? 8 : 4)} x2={x} y2={Y + (isOrigin ? 8 : 4)} stroke={isOrigin ? '#222' : '#888'} strokeWidth={isOrigin ? 2 : 1} />
              <text x={x} y={Y + 22} textAnchor="middle" fontSize="11"
                    fill={markTone ? toneColor[markTone] : (isOrigin ? '#222' : '#666')}
                    fontWeight={markTone || isOrigin ? 700 : 400}>
                {v}
              </text>
            </g>
          );
        })}
        {/* marks(实心圆) */}
        {marks.map((m, i) => (
          <circle key={`m${i}`} cx={toX(m.value)} cy={Y} r="5" fill={toneColor[m.tone ?? 'neutral']} />
        ))}
        {/* mark label(轴下方,在 tick 数字下面) */}
        {marks.map((m, i) => m.label && (
          <text key={`ml${i}`} x={toX(m.value)} y={Y + 42} textAnchor="middle" fontSize="11" fill={toneColor[m.tone ?? 'neutral']} fontWeight={700}>
            {m.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

// 让 TS 知道 NumberLineMark 类型被引用了(防 verbatimModuleSyntax + noUnusedLocals)
type _Used = NumberLineMark;
```

(末尾 `type _Used = NumberLineMark;` 同前任务说明:如果不报错就删掉。)

- [ ] **Step 4: 跑测试 + tsc**

Run: `npx vitest run src/components/figures/NumberLineMini.test.tsx && npx tsc -b`
Expected: 5 passed,tsc 干净。

- [ ] **Step 5: 跑完整套件 + build**

Run: `npm run test:ci && npm run build`
Expected: 64/64,build 干净。

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat(figures): add NumberLineMini SVG (parameterized for 3 modes)"
```

---

## Task 6: `AltitudeMini` figure(概念 5 用)

**Files:**
- Create: `src/components/figures/AltitudeMini.tsx`
- Create: `src/components/figures/AltitudeMini.test.tsx`

**Steps:**

- [ ] **Step 1: 写失败测试**

```tsx
import { render, screen } from '@testing-library/react';
import { AltitudeMini } from './AltitudeMini';

test('peak / basin 各自渲染 label 和带符号数值', () => {
  render(<AltitudeMini items={[
    { value: 8848, label: '珠峰',     shape: 'peak'  },
    { value: -155, label: '吐鲁番盆地', shape: 'basin' },
  ]} />);
  expect(screen.getByText('珠峰')).toBeInTheDocument();
  expect(screen.getByText('吐鲁番盆地')).toBeInTheDocument();
  expect(screen.getByText('+8848')).toBeInTheDocument();
  expect(screen.getByText('-155')).toBeInTheDocument();
});

test('海平面 label(自定义或默认)', () => {
  render(<AltitudeMini items={[]} seaLevelLabel="海平面就是 0" />);
  expect(screen.getByText('海平面就是 0')).toBeInTheDocument();
});

test('默认 seaLevelLabel', () => {
  render(<AltitudeMini items={[{ value: 100, label: 'X', shape: 'peak' }]} />);
  expect(screen.getByText(/海平面.*0/)).toBeInTheDocument();
});

test('有 data-testid="figure-altitudeMini"', () => {
  render(<AltitudeMini items={[]} />);
  expect(screen.getByTestId('figure-altitudeMini')).toBeInTheDocument();
});
```

- [ ] **Step 2: 跑确认失败**

Run: `npx vitest run src/components/figures/AltitudeMini.test.tsx`
Expected: FAIL。

- [ ] **Step 3: 写实现**

```tsx
import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'altitudeMini' }>, 'type'>;
type Item = Props['items'][number];

const W = 360, H = 180, SEA_Y = 90;
const PEAK_TOP = 28;
const BASIN_BOTTOM = H - 28;

export function AltitudeMini({ items, seaLevelLabel = '海平面(0)' }: Props) {
  const peaks: Item[]  = items.filter((it) => it.shape === 'peak'  || (it.shape !== 'basin' && it.value > 0));
  const basins: Item[] = items.filter((it) => it.shape === 'basin' || (it.shape !== 'peak'  && it.value < 0));

  return (
    <div className="figure figure-altitude-mini" data-testid="figure-altitudeMini">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="海拔高度示意"
           style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }}>
        {/* 海平面 */}
        <line x1={20} y1={SEA_Y} x2={W - 20} y2={SEA_Y} stroke="#3b7fb8" strokeWidth="2" strokeDasharray="6,3" />
        <text x={W - 24} y={SEA_Y - 6} textAnchor="end" fontSize="11" fill="#3b7fb8" fontWeight="700">{seaLevelLabel}</text>
        {/* peaks(山尖向上) */}
        {peaks.map((it, i) => {
          const cx = 90 + i * 120;
          return (
            <g key={`p${i}`}>
              <polygon points={`${cx - 32},${SEA_Y} ${cx + 32},${SEA_Y} ${cx},${PEAK_TOP}`}
                       fill="rgba(47,125,79,0.18)" stroke="var(--accent)" strokeWidth="1.5" />
              <text x={cx} y={PEAK_TOP - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent)">+{it.value}</text>
              <text x={cx} y={SEA_Y + 16} textAnchor="middle" fontSize="11" fill="var(--muted)">{it.label}</text>
            </g>
          );
        })}
        {/* basins(V 形向下) */}
        {basins.map((it, i) => {
          const cx = W - 90 - i * 120;
          return (
            <g key={`b${i}`}>
              <polygon points={`${cx - 34},${SEA_Y} ${cx + 34},${SEA_Y} ${cx + 16},${BASIN_BOTTOM} ${cx - 16},${BASIN_BOTTOM}`}
                       fill="rgba(192,57,43,0.16)" stroke="var(--warn)" strokeWidth="1.5" />
              <text x={cx} y={BASIN_BOTTOM + 14} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--warn)">{it.value}</text>
              <text x={cx} y={SEA_Y - 6} textAnchor="middle" fontSize="11" fill="var(--muted)">{it.label}</text>
            </g>
          );
        })}
        <text x={W / 2} y={H - 4} textAnchor="middle" fontSize="9" fill="var(--muted)" fontStyle="italic">(示意,不按比例)</text>
      </svg>
    </div>
  );
}
```

- [ ] **Step 4: 跑测试 + tsc**

Run: `npx vitest run src/components/figures/AltitudeMini.test.tsx && npx tsc -b`
Expected: 4 passed,tsc 干净。

- [ ] **Step 5: 跑完整套件 + build**

Run: `npm run test:ci && npm run build`
Expected: 68/68,build 干净。

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat(figures): add AltitudeMini SVG (sea level + peak/basin illustration)"
```

---

## Task 7: 更新 `ExplainSection` 派发 4 个新 figure 块

**Files:**
- Modify: `src/components/ExplainSection.tsx`
- Modify: `src/components/ExplainSection.test.tsx`

**Steps:**

- [ ] **Step 1: 在测试里加 4 个派发用例**

把 `src/components/ExplainSection.test.tsx` 末尾追加 4 个测试:

```tsx
import { DirectionPair } from './../components/figures/DirectionPair';  // 仅用于类型 — 实际从 ExplainSection 渲染
// (实际不需要 import 上面这个;只是说明意图)

test('派发 directionPair', () => {
  render(<ExplainSection blocks={[{
    type: 'directionPair', centerLabel: 'C',
    left:  { label: 'L', tone: 'neg' },
    right: { label: 'R', tone: 'pos' },
  }]} />);
  expect(screen.getByTestId('figure-directionPair')).toBeInTheDocument();
});

test('派发 thermometerMini', () => {
  render(<ExplainSection blocks={[{ type: 'thermometerMini', min: -10, max: 10 }]} />);
  expect(screen.getByTestId('figure-thermometerMini')).toBeInTheDocument();
});

test('派发 numberLineMini', () => {
  render(<ExplainSection blocks={[{ type: 'numberLineMini', min: -2, max: 2, marks: [] }]} />);
  expect(screen.getByTestId('figure-numberLineMini')).toBeInTheDocument();
});

test('派发 altitudeMini', () => {
  render(<ExplainSection blocks={[{ type: 'altitudeMini', items: [] }]} />);
  expect(screen.getByTestId('figure-altitudeMini')).toBeInTheDocument();
});
```

(注: 删掉上面那行说明性的 `import ... DirectionPair` 注释 — 实际测试文件**不**直接 import figure 组件,只通过 `ExplainSection` 间接渲染。)

- [ ] **Step 2: 跑确认 4 个新测试失败(老的 2 个还过)**

Run: `npx vitest run src/components/ExplainSection.test.tsx`
Expected: 老的 2 个 pass,新的 4 个 fail(因为 ExplainSection 还不识别这些 type)。

- [ ] **Step 3: 重写 `src/components/ExplainSection.tsx` 派发逻辑**

完整替换文件:

```tsx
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
```

- [ ] **Step 4: 跑测试确认 6 个全过**

Run: `npx vitest run src/components/ExplainSection.test.tsx`
Expected: 6 passed。

- [ ] **Step 5: 跑完整套件 + build**

Run: `npm run test:ci && npm run build`
Expected: 72/72,build 干净。

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat(components): ExplainSection dispatches 4 figure block types"
```

---

## Task 8: 给 Thermometer + NumberLine widget 加 CSS 过渡

两个 widget 都是几行 CSS 改动,一起做。

**Files:**
- Modify: `src/widgets/Thermometer.tsx` (1 行 inline style)
- Modify: `src/widgets/NumberLine.tsx` (1 行 inline style)

**Steps:**

- [ ] **Step 1: 改 `src/widgets/Thermometer.tsx`** — 在渲染 `.mercury` 的那个 `<div>` 上加 `style.transition`。

找到这行(在 JSX 里):

```tsx
<div className="mercury" style={{ height: `${fillPct}%` }} />
```

改成:

```tsx
<div className="mercury" style={{ height: `${fillPct}%`, transition: 'height 300ms ease-out' }} />
```

- [ ] **Step 2: 改 `src/widgets/NumberLine.tsx`** — 给那个表示点的 `<circle>`(类名 `nl-point`)加 style。

找到这行:

```tsx
<circle className="nl-point" cx={toX(value)} cy={Y} r={9} />
```

改成:

```tsx
<circle className="nl-point" cx={toX(value)} cy={Y} r={9} style={{ transition: 'cx 200ms ease-out' }} />
```

- [ ] **Step 3: 跑两个 widget 的 file-specific 测试,确认现有断言都还过**

Run: `npx vitest run src/widgets/Thermometer.test.tsx src/widgets/NumberLine.test.tsx`
Expected: 全过(动画是表现层,断言不受影响)。

- [ ] **Step 4: 跑完整套件 + build**

Run: `npm run test:ci && npm run build`
Expected: 72/72(数量不变),build 干净。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat(widgets): add CSS transition to Thermometer mercury + NumberLine point"
```

---

## Task 9: ScenarioCards 翻页加入场动画

**Files:**
- Modify: `src/widgets/ScenarioCards.tsx`
- Modify: `src/styles.css`

**Steps:**

- [ ] **Step 1: 改 `src/widgets/ScenarioCards.tsx`** — 给当前卡片的外层 `.card` 加 `key={idx}` 强制重挂载

找到这行(应该在 `phase === 'answering' || phase === 'checked'` 分支里渲染卡片的地方):

```tsx
<div className="card">{card.prompt}</div>
```

改成:

```tsx
<div className="card" key={idx}>{card.prompt}</div>
```

- [ ] **Step 2: 改 `src/styles.css`** — 加 keyframes 和动画规则

在文件末尾追加:

```css
/* ScenarioCards 翻页入场 */
@keyframes scenario-card-slide-in {
  from { transform: translateX(24px); opacity: 0; }
  to   { transform: translateX(0);    opacity: 1; }
}
.scenario-cards .card {
  animation: scenario-card-slide-in 260ms ease-out;
}
```

- [ ] **Step 3: 跑 ScenarioCards 测试**

Run: `npx vitest run src/widgets/ScenarioCards.test.tsx`
Expected: 4 passed(`key={idx}` 重挂载不影响 `getByRole`/`getByText`)。

- [ ] **Step 4: 跑完整套件 + build**

Run: `npm run test:ci && npm run build`
Expected: 72/72,build 干净。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat(widgets): ScenarioCards slide-in entrance on page turn"
```

---

## Task 10: ElevatorFloors 重构 — 把 🛗 抠成独立"小车"平滑滑动

5 个 widget 改动里最大的一处。把 🛗 从按钮文字里拿掉,在 `.shaft` 内放一个绝对定位的 `.elevator-car`,根据当前楼层的索引算 `top`,加 CSS transition。

**Files:**
- Modify: `src/widgets/ElevatorFloors.tsx`
- Modify: `src/styles.css`

**Steps:**

- [ ] **Step 1: 重写 `src/widgets/ElevatorFloors.tsx` 的渲染逻辑**

完整替换返回的 JSX(只动 `return (...)`,保留导入、`floorLabel`、`useState` 那些):

```tsx
import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'elevatorFloors' }>, 'kind'>;

export function floorLabel(n: number): string {
  if (n < 0) return `B${-n}`;
  if (n === 0) return '大堂';
  return `${n}楼`;
}

export function ElevatorFloors({ minFloor, maxFloor, start }: Props) {
  const [floor, setFloor] = useState(start);
  const floors: number[] = [];
  for (let f = maxFloor; f >= minFloor; f--) floors.push(f); // 从上到下

  const idxOfCurrent = floors.indexOf(floor); // 第几行
  const totalRows = floors.length;
  // CSS 每行按钮高度大概 44px(min-height),用百分比定位 .elevator-car
  const carTopPct = totalRows > 1 ? (idxOfCurrent / (totalRows - 1)) * 100 : 50;

  return (
    <div className="widget elevator">
      <div className="shaft" style={{ position: 'relative' }}>
        {floors.map((f) => (
          <button
            key={f}
            className={`floor-btn${f === floor ? ' here' : ''}${f < 0 ? ' underground' : ''}`}
            aria-label={floorLabel(f)}
            onClick={() => setFloor(f)}
          >
            {floorLabel(f)}
          </button>
        ))}
        <span className="elevator-car"
              style={{ top: `${carTopPct}%`, transition: 'top 400ms cubic-bezier(.4,.2,.2,1)' }}
              aria-hidden>
          🛗
        </span>
      </div>
      <div className="readout" data-testid="elevator-readout">
        电梯现在停在:{floorLabel(floor)},用一个数表示就是 {floor}
        {floor < 0 && '(地下层,所以是负数)'}
        {floor === 0 && '(大堂就是 0,不上也不下)'}
        {floor > 0 && '(地面以上,所以是正数)'}
      </div>
    </div>
  );
}
```

注: 关键变化是 (1) 按钮文字里不再有 `{f === floor ? '🛗' : ''}`,(2) 新增 `<span className="elevator-car">` 绝对定位元素,(3) `aria-label` 保留(测试靠它找按钮)。

- [ ] **Step 2: 改 `src/styles.css`** — 在 `.elevator .shaft` 现有规则附近(找 `.elevator` 那几条),加 `.elevator-car`

在文件末尾(或 `.elevator` 已有规则附近)追加:

```css
/* ElevatorFloors 电梯小车 */
.elevator .shaft { position: relative; }
.elevator .elevator-car {
  position: absolute;
  left: -28px;                /* 在按钮列左边 */
  font-size: 22px;
  line-height: 1;
  transform: translateY(-50%);
  pointer-events: none;
}
```

- [ ] **Step 3: 跑 ElevatorFloors 测试 — 现有断言必须全过**

Run: `npx vitest run src/widgets/ElevatorFloors.test.tsx`
Expected: 3 passed。

如果第 3 个测试(`.here` / `.underground` 类)失败,可能是按钮 `className` 模板字符串落实有出入 — 仔细核对 `className=\`floor-btn${f === floor ? ' here' : ''}${f < 0 ? ' underground' : ''}\`` 是否一字不差。

- [ ] **Step 4: 跑完整套件 + build**

Run: `npm run test:ci && npm run build`
Expected: 72/72,build 干净。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "refactor(widgets): ElevatorFloors extracts 🛗 into floating car with slide transition"
```

---

## Task 11: MoneyLedger 余额 count-up 动画

**Files:**
- Modify: `src/widgets/MoneyLedger.tsx`
- Modify: `src/widgets/MoneyLedger.test.tsx`(把 4 个同步断言改成 `await waitFor`)

**Steps:**

- [ ] **Step 1: 改 `src/widgets/MoneyLedger.tsx`** — 引入 `useAnimatedNumber`,显示用动画值,`negative` 类基于真实余额

完整替换文件:

```tsx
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
```

- [ ] **Step 2: 改 `src/widgets/MoneyLedger.test.tsx`** — 把 4 个同步断言改成 `await waitFor`,让 RAF 动画收尾

完整替换文件:

```tsx
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MoneyLedger } from './MoneyLedger';

const props = { start: 20, actions: [
  { label: '＋50 妈妈给的零花钱', delta: 50 },
  { label: '－80 买文具', delta: -80 },
] };

test('显示初始余额', async () => {
  render(<MoneyLedger {...props} />);
  await waitFor(() => expect(screen.getByTestId('balance')).toHaveTextContent('20'));
});

test('点击动作按钮,余额累加', async () => {
  render(<MoneyLedger {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '＋50 妈妈给的零花钱' }));
  await waitFor(() => expect(screen.getByTestId('balance')).toHaveTextContent('70'), { timeout: 2000 });
});

test('余额变负时加 negative 类', async () => {
  render(<MoneyLedger {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '－80 买文具' }));
  await waitFor(() => expect(screen.getByTestId('balance')).toHaveTextContent('-60'), { timeout: 2000 });
  expect(screen.getByTestId('balance')).toHaveClass('negative');
});

test('重置按钮把余额还原', async () => {
  render(<MoneyLedger {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '－80 买文具' }));
  await waitFor(() => expect(screen.getByTestId('balance')).toHaveTextContent('-60'), { timeout: 2000 });
  await userEvent.click(screen.getByRole('button', { name: '重置' }));
  await waitFor(() => expect(screen.getByTestId('balance')).toHaveTextContent('20'), { timeout: 2000 });
  expect(screen.getByTestId('balance')).not.toHaveClass('negative');
});
```

- [ ] **Step 3: 跑 MoneyLedger 测试**

Run: `npx vitest run src/widgets/MoneyLedger.test.tsx`
Expected: 4 passed。如果某个测试超时,把对应 `waitFor` 的 `timeout` 调到 3000ms,但更可能是 `useAnimatedNumber` 没在 jsdom 环境里跑 RAF — 检查 jsdom 是否提供 `requestAnimationFrame`(应该有);如果没有,在 `src/test-setup.ts` 加 polyfill:`globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16); globalThis.cancelAnimationFrame = (id) => clearTimeout(id);`

- [ ] **Step 4: 跑完整套件 + build**

Run: `npm run test:ci && npm run build`
Expected: 72/72,build 干净。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat(widgets): MoneyLedger balance count-up animation"
```

---

## Task 12: 插图数据 — 概念 1(directionPair)+ 概念 2(thermometerMini)

**Files:**
- Modify: `src/data/unit-negatives/concept-1-why-negatives.ts`
- Modify: `src/data/unit-negatives/concept-2-read-write.ts`

**Steps:**

- [ ] **Step 1: 改 `src/data/unit-negatives/concept-1-why-negatives.ts`**

在 `explain:` 数组里,**第一个 `p` 段后、`table` 块之前**,插入一条 `directionPair` 块。

找到 `explain:` 数组的开头(应该长这样):

```ts
  explain: [
    { type: 'p', text: '生活里有很多"成对出现、意思正好相反"的量。比如:往银行存钱 ↔ 取钱;电梯上升 ↔ 下降;今天比昨天暖 ↔ 比昨天冷;地铁卡充值 ↔ 刷卡扣钱。' },
    { type: 'table', headers: ...
```

在这两块之间插入:

```ts
    {
      type: 'directionPair',
      centerLabel: '原来的钱(0)',
      left:  { arrowText: '← 出', label: '取出 / 花掉',  tone: 'neg' },
      right: { arrowText: '进 →', label: '存入 / 进账',  tone: 'pos' },
    },
```

(所以插入后顺序是:`p` → `directionPair` → `table` → ……保持原样。)

- [ ] **Step 2: 改 `src/data/unit-negatives/concept-2-read-write.ts`**

在 `explain:` 数组里,**`callout` 块之后**(0 是分界线那段之后),插入一条 `thermometerMini` 块。

找到 `callout` 块(关键字"既不是正数也不是负数 / 分界线"),在它之后、`table` 块之前,插入:

```ts
    {
      type: 'thermometerMini',
      min: -20, max: 40,
      aboveLabel: '零上(正数)',
      belowLabel: '零下(负数)',
      zeroNote: '0℃ — 既不正也不负,正好在分界上',
    },
```

- [ ] **Step 3: 跑 tsc + 完整测试 + build**

Run: `npx tsc -b && npm run test:ci && npm run build`
Expected: tsc 干净,72/72,build 干净。

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat(data): insert figures into concepts 1 and 2"
```

---

## Task 13: 插图数据 — 概念 3 两处(numberLineMini × 2)

**Files:**
- Modify: `src/data/unit-negatives/concept-3-number-line.ts`

**Steps:**

- [ ] **Step 1: 改概念 3,在 `explain:` 数组里插入两个 `numberLineMini` 块**

打开 `src/data/unit-negatives/concept-3-number-line.ts`,在 `explain:` 数组里:

**第 1 处插入**:第一个 `p` 段(讲三要素的)之后,第二个 `p` 段(讲正数右边/负数左边)之前。内容:

```ts
    {
      type: 'numberLineMini',
      min: -3, max: 3,
      marks: [{ value: 0, label: '原点' }],
      connectors: [{ from: 0, to: 1, label: '一格 = 单位长度' }],
      directionLabels: { right: '正方向 →' },
    },
```

**第 2 处插入**:`callout` 块(对称那段)之后,最后一个 `p` 段(讲拖点 demo 的)之前。内容:

```ts
    {
      type: 'numberLineMini',
      min: -4, max: 4,
      marks: [
        { value: -3, tone: 'neg' },
        { value:  0 },
        { value:  3, tone: 'pos' },
      ],
      connectors: [
        { from: 0, to: -3, label: '3 格' },
        { from: 0, to:  3, label: '3 格' },
      ],
    },
```

最终顺序:p(三要素) → numberLineMini(三要素图) → p(正数右边/负数左边) → callout(对称) → numberLineMini(对称图) → p(拖点 demo)。

- [ ] **Step 2: 跑 tsc + 完整测试 + build**

Run: `npx tsc -b && npm run test:ci && npm run build`
Expected: tsc 干净,72/72,build 干净。

- [ ] **Step 3: 提交**

```bash
git add -A && git commit -m "feat(data): insert 2 number-line figures into concept 3"
```

---

## Task 14: 插图数据 — 概念 4(numberLineMini)+ 概念 5(altitudeMini)

**Files:**
- Modify: `src/data/unit-negatives/concept-4-compare.ts`
- Modify: `src/data/unit-negatives/concept-5-apply.ts`

**Steps:**

- [ ] **Step 1: 改 `src/data/unit-negatives/concept-4-compare.ts`**

在 `explain:` 数组里,**`callout` 块(讲 −5 < −3 那段)之后**,`table` 块之前,插入:

```ts
    {
      type: 'numberLineMini',
      min: -6, max: 0,
      marks: [
        { value: -5, tone: 'neg', label: '−5' },
        { value: -3, tone: 'neg', label: '−3' },
      ],
      directionLabels: { left: '← 更小', right: '更大 →' },
    },
```

- [ ] **Step 2: 改 `src/data/unit-negatives/concept-5-apply.ts`**

在 `explain:` 数组里,**第一个 `p` 段(讲两步法的)之后**,`table` 块之前,插入:

```ts
    {
      type: 'altitudeMini',
      items: [
        { value:  8848, label: '珠穆朗玛峰',  shape: 'peak'  },
        { value:  -155, label: '吐鲁番盆地',  shape: 'basin' },
      ],
      seaLevelLabel: '海平面(0)',
    },
```

- [ ] **Step 3: 跑 tsc + 完整测试 + build**

Run: `npx tsc -b && npm run test:ci && npm run build`
Expected: tsc 干净,72/72,build 干净。

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat(data): insert figures into concepts 4 and 5"
```

---

## Task 15: 终审走查 — 整体过一遍 + 对照验收清单

**Files:** 可能小改若干(按走查发现)。

**Steps:**

- [ ] **Step 1: 跑全套测试 + build**

Run: `npm run test:ci && npm run build`
Expected: 72/72(也可能因新 ExplainSection 测试更多,如 ~72-74),`npm run build` 成功。

- [ ] **Step 2: 走查 5 个概念的 explain 数组,确认插图都插对了位置**

```bash
cd "/mnt/sda1/分析数据归档/08_数学课纲"
grep -l "directionPair\|thermometerMini\|numberLineMini\|altitudeMini" src/data/unit-negatives/concept-*.ts
```

Expected: 5 个 concept-*.ts 文件都列出来(每个至少有 1 处插图引用,概念 3 有 2 处)。

逐文件人工 review(读 explain 数组的顺序),确保:
- concept 1: p → **directionPair** → table → callout → p
- concept 2: p → p → callout → **thermometerMini** → table → p
- concept 3: p → **numberLineMini(三要素)** → p → callout → **numberLineMini(对称)** → p
- concept 4: p → p → callout → **numberLineMini(比较)** → table → p
- concept 5: p → **altitudeMini** → table → callout → p

如果有位置不对的,小改一下,跑测试 + build 确认后提交。

- [ ] **Step 3: 对照 spec §8 验收清单**

打开 `docs/superpowers/specs/2026-05-13-visuals-pass-design.md` 的 §8,逐条勾:

1. ✅ 5 个概念的讲解段都至少多了 1 张插图,共 6 张(概念 3 两张)
2. ✅ 5 个 widget 都有顺滑过渡(肉眼可见,~200–400ms)— Thermometer 水银,NumberLine 点,ElevatorFloors 小车,ScenarioCards 卡片入场,MoneyLedger 余额 count-up
3. ✅ `npm run test:ci` 通过(目标 ~62–74,实际看)
4. ✅ `npm run build` 干净
5. ✅ iPad/桌面浏览器上手指/鼠标动 widget 时,动画肉眼可见
6. ✅ 插图都符合 Style A(细线/淡色/主题色)
7. ✅ 跟之前的 35 个 commit 不冲突,继续在 main 上线性追加

如果有未达成的,做小修;每修一项单独提交。

- [ ] **Step 4: 检查 git 历史干净**

```bash
git log --oneline | head -20
git status
```

Expected: 一串 feat(...) 的提交,工作区干净。

- [ ] **Step 5: 最终验证 build**

```bash
npm run build
```

Expected: 成功,生成 `dist/` 含 `index.html` 和 JS/CSS bundle。

- [ ] **Step 6: 如果上面走查有任何小改,提交;否则跳过这步**

```bash
git add -A && git commit -m "polish: visuals pass walkthrough fixes"  # 仅在有修改时
```

> 🏁 **完工。** 全套 5 个概念的讲解段都有了 Style A 风格的小插图(共 6 张),5 个 widget 都有顺滑过渡动画。

---

## Self-Review Notes

Spec coverage 自查:

- ✅ Spec §1 表的 6 张插图都有对应 task(1 张 directionPair / 1 张 thermometerMini / 3 处 numberLineMini / 1 张 altitudeMini),且各自归到 Tasks 3–6 实现 + Tasks 12–14 插数据。
- ✅ Spec §2 表的 5 个 widget 动画都有对应 task: Thermometer & NumberLine = Task 8;ScenarioCards = Task 9;ElevatorFloors 重构 = Task 10;MoneyLedger count-up = Task 11。
- ✅ Spec §3 文件结构都覆盖到。`useAnimatedNumber` = Task 2。`ExplainSection` 派发 = Task 7。`types.ts` 扩 = Task 1。`styles.css` 改在 Task 9(scenarioCards keyframes)、Task 10(elevator-car)里。
- ✅ Spec §4/§5 的类型和数据配置在 Tasks 1 / 12-14 里。
- ✅ Spec §6 测试策略覆盖到:figure smoke = Tasks 3-6;ExplainSection 派发 = Task 7;useAnimatedNumber = Task 2;widget 现有断言修整 = Task 11(MoneyLedger 改 async + waitFor)。
- ✅ Spec §7 YAGNI(不引动画库、不做剧情、不动主交互)— Task 中没有相关动作。
- ✅ Spec §8 验收 = Task 15 检查清单。

Placeholder 自查: 无 TBD/TODO/"Similar to Task N"/未定义引用。所有代码都给齐了。

Type 一致性自查:
- `ExplainBlock` 在 Task 1 加 4 个变体 → Task 7 的 switch 全覆盖 → Tasks 3-6 的 figure 组件用 `Extract<ExplainBlock, { type: 'X' }>` 各自抽自己的 props → Tasks 12-14 的数据使用一致字段。✅
- `DirectionEnd` 和 `NumberLineMark` 在 Task 1 定义,在 Tasks 3 & 5 的组件里被引用。✅
- `useAnimatedNumber(target, durationMs)` 在 Task 2 定义,在 Task 11 调用。签名一致。✅
- `floorLabel(n)` 在 Task 10 重构里保留 `export`,签名不变。✅

如果发现遗漏会在 Task 15 一并修。
