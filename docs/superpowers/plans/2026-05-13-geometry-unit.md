# 几何小实践(面积)单元实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在已建成的多概念学习网站上,加入"几何小实践(面积)"这第二个完整单元 — 5 个概念(平行四边形/三角形/梯形/面积单位换算/综合应用),2 个新交互组件(ShapeMorph 割补法动画 + AreaUnitGrid 单位换算缩放),以及一次性的"App 多单元 tab 切换"架构改动。

**Architecture:** 在现有的内容数据架构上扩展 — `WidgetSpec` 联合加 2 个 `kind`,`src/widgets/` 加 2 个新组件,`src/components/` 加一个 `UnitTabs`,`App.tsx` 扩成"按单元切换";`src/data/unit-geometry/` 新目录,5 个概念按现有"五段式"模板;ExplainBlock 不动(几何讲解段用现有 p/callout/table)。无新依赖,纯 CSS 过渡。

**Tech Stack:** React 19, TypeScript 6, Vite 8, Vitest 4 + @testing-library/react(jsdom);内联 SVG;CSS keyframes / transitions。

**Upstream:** spec 在 `docs/superpowers/specs/2026-05-13-geometry-unit-design.md`;现有项目结构见 `docs/superpowers/plans/2026-05-13-math-tutor-pilot.md` 和 `docs/superpowers/plans/2026-05-13-visuals-pass.md`。

**仓库根:** `/mnt/sda1/分析数据归档/08_数学课纲/`,git 仓库,`master` 分支。

---

## File Structure

| 文件 | 职责 | 新/改 |
|------|------|-------|
| `src/lib/types.ts` | `WidgetSpec` 联合加 `shapeMorph` 和 `areaUnitGrid` 两个 kind | 改 |
| `src/widgets/ShapeMorph.tsx` | 参数化"割补法"动画 widget,3 种 mode:`parallelogramToRect` / `triangleDoubled` / `trapezoidDoubled` | 新 |
| `src/widgets/ShapeMorph.test.tsx` | 渲染、▶/⟲ 按钮、phase 状态切换 | 新 |
| `src/widgets/AreaUnitGrid.tsx` | 1m² ↔ 10000cm² 二维缩放演示 widget | 新 |
| `src/widgets/AreaUnitGrid.test.tsx` | 渲染、放大/缩回按钮、文案切换 | 新 |
| `src/widgets/Widget.tsx` | switch 加 2 个 case 派发新组件 | 改 |
| `src/widgets/Widget.test.tsx` | 加 2 个 case 派发测试 | 改 |
| `src/components/UnitTabs.tsx` | 顶部水平 tab 栏,每单元一个 tab,高亮当前 | 新 |
| `src/components/UnitTabs.test.tsx` | 渲染所有 tab、点击触发 onSelect | 新 |
| `src/App.tsx` | 加 `selectedUnitId` 状态、UnitTabs 组件接入、hash 扩成 `#/unit-id/concept-id`(向后兼容旧 hash) | 改 |
| `src/App.test.tsx` | 加多单元切换测试 | 改 |
| `src/styles.css` | 加 `.unit-tabs` 样式 + 新 widget 的容器类 + ShapeMorph 动画 keyframes | 改 |
| `src/data/index.ts` | `course.units` 数组加入 `unitGeometry` | 改 |
| `src/data/unit-geometry/index.ts` | `unitGeometry: Unit` 装 5 个 concept | 新 |
| `src/data/unit-geometry/concept-1-parallelogram.ts` | 概念 1 内容数据 | 新 |
| `src/data/unit-geometry/concept-2-triangle.ts` | 概念 2 | 新 |
| `src/data/unit-geometry/concept-3-trapezoid.ts` | 概念 3 | 新 |
| `src/data/unit-geometry/concept-4-area-units.ts` | 概念 4 | 新 |
| `src/data/unit-geometry/concept-5-apply.ts` | 概念 5 | 新 |

**总计 14 个任务**(下文)。新建 11 个文件 / 修改 7 个文件。预期测试数从 76 涨到 ~85。

---

## Task 1: WidgetSpec 联合加 2 个 kind

**Files:**
- Modify: `src/lib/types.ts`

**Steps:**

- [ ] **Step 1: 改 `src/lib/types.ts`,在 `WidgetSpec` 联合末尾追加 2 个变体**

找到 `export type WidgetSpec =` 开头,在 `scenarioCards` 后追加:

```ts
  | { kind: 'shapeMorph';
      mode: 'parallelogramToRect' | 'triangleDoubled' | 'trapezoidDoubled';
      base: number;           // 底(SVG 单位)
      height: number;         // 高
      topBase?: number;       // 仅梯形:上底
      slant?: number;         // 平行四边形/梯形的倾斜偏移
      labelBase?: string;     // "底 = 5 cm"
      labelHeight?: string;   // "高 = 3 cm"
      labelTopBase?: string;  // "上底 = 4 cm"
    }
  | { kind: 'areaUnitGrid';
      // 默认展示 1m × 1m → 100×100 cm 网格;参数化以便复用
      bigSide: number;        // 大格边长(用户能读懂的值,如 1)
      bigUnit: string;        // 大格单位,如 'm'
      bigAreaLabel: string;   // 大格面积说明,如 '1 m² (1m × 1m)'
      smallSide: number;      // 小格边长,如 100
      smallUnit: string;      // 小格单位,如 'cm'
      smallAreaLabel: string; // '10 000 cm² (100 × 100 个 1 cm²)'
      gridLinesPerSide: number; // 渲染用 grid 线条数,通常 10(不渲染 100 线,密度太高)
    };
```

- [ ] **Step 2: 验证编译**

```bash
cd "/mnt/sda1/分析数据归档/08_数学课纲"
npx tsc -b
```
Expected: 无错误。

- [ ] **Step 3: 跑全套测试 + build,确认现有测试不受影响**

```bash
npm run test:ci && npm run build
```
Expected: 76/76 通过,build 干净。

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat(types): add shapeMorph + areaUnitGrid kinds to WidgetSpec"
```

---

## Task 2: 几何单元骨架 + 加入 course

**Files:**
- Create: `src/data/unit-geometry/index.ts`
- Modify: `src/data/index.ts`

**Steps:**

- [ ] **Step 1: 创建 `src/data/unit-geometry/index.ts`**

```ts
import type { Unit } from '../../lib/types';
// 概念会在后续任务里逐个 import 进来

export const unitGeometry: Unit = {
  id: 'geometry',
  title: '几何小实践(面积)',
  intro: '生活里到处是各种形状 — 地砖、菜地、田字格本、上海弄堂、操场。这一单元学怎么算它们的"面积"(填里面 vs 走一圈),还要看懂"为什么"面积公式是那样,而不是死记硬背。最后还把跟单位有关的大坑(1 m² ≠ 100 cm²)讲清楚。',
  concepts: [
    // 概念 1-5 在 Tasks 9-13 里依次 push 进来
  ],
};
```

- [ ] **Step 2: 改 `src/data/index.ts`,在 import 区加,在 `units` 数组里加**

完整改后的文件:

```ts
import type { Course } from '../lib/types';
import { unitNegatives } from './unit-negatives';
import { unitGeometry } from './unit-geometry';

export const course: Course = {
  id: 'huijiao-grade5-term1',
  title: '数学提前学 · 沪教版五年级上',
  units: [unitNegatives, unitGeometry],
};

// 兼容旧引用:第一个单元仍叫 pilotUnit(以后可以慢慢淘汰这个名字)
export const pilotUnit = course.units[0];
export const conceptsInPilot = pilotUnit.concepts;
```

- [ ] **Step 3: 跑 tsc + 全套测试 + build**

```bash
npx tsc -b && npm run test:ci && npm run build
```
Expected: 76/76,build 干净。(此时 App 还只显示第一个单元,几何 unit 存在但看不到。)

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat(data): add empty unitGeometry to course"
```

---

## Task 3: UnitTabs 组件(TDD)

**Files:**
- Create: `src/components/UnitTabs.tsx`
- Create: `src/components/UnitTabs.test.tsx`

**Steps:**

- [ ] **Step 1: 写失败测试 `src/components/UnitTabs.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UnitTabs } from './UnitTabs';
import type { Unit } from '../lib/types';

const u = (id: string, title: string): Unit => ({ id, title, intro: '', concepts: [] });
const units: Unit[] = [u('a', '正负数初步'), u('b', '几何小实践(面积)')];

test('列出每个单元一个 tab', () => {
  render(<UnitTabs units={units} currentId="a" onSelect={() => {}} />);
  expect(screen.getByRole('button', { name: '正负数初步' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '几何小实践(面积)' })).toBeInTheDocument();
});

test('当前 tab 加 current 类', () => {
  render(<UnitTabs units={units} currentId="b" onSelect={() => {}} />);
  expect(screen.getByRole('button', { name: '几何小实践(面积)' })).toHaveClass('current');
  expect(screen.getByRole('button', { name: '正负数初步' })).not.toHaveClass('current');
});

test('点击非当前 tab 触发 onSelect 带该 unit id', async () => {
  const onSelect = vi.fn();
  render(<UnitTabs units={units} currentId="a" onSelect={onSelect} />);
  await userEvent.click(screen.getByRole('button', { name: '几何小实践(面积)' }));
  expect(onSelect).toHaveBeenCalledWith('b');
});
```

- [ ] **Step 2: 跑确认失败**

Run: `npx vitest run src/components/UnitTabs.test.tsx`
Expected: FAIL(模块不存在)。

- [ ] **Step 3: 写实现 `src/components/UnitTabs.tsx`**

```tsx
import type { Unit } from '../lib/types';

export function UnitTabs({ units, currentId, onSelect }: {
  units: Unit[];
  currentId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <nav className="unit-tabs" aria-label="选择单元">
      {units.map((u) => (
        <button
          key={u.id}
          className={`unit-tab${u.id === currentId ? ' current' : ''}`}
          onClick={() => onSelect(u.id)}
        >
          {u.title}
        </button>
      ))}
    </nav>
  );
}
```

- [ ] **Step 4: 改 `src/styles.css`,在文件末尾追加**

```css
/* 顶部单元切换 tab */
.unit-tabs {
  display: flex;
  gap: 4px;
  padding: 8px 20px 0;
  border-bottom: 1px solid var(--line);
  background: var(--card);
  flex-wrap: wrap;
}
.unit-tabs .unit-tab {
  border: 1px solid var(--line);
  border-bottom: none;
  background: var(--bg);
  border-radius: 10px 10px 0 0;
  padding: 8px 14px;
  font-size: 14px;
  color: var(--muted);
  min-height: 36px;
  margin-bottom: -1px; /* 让 current tab 的下边线跟 .unit-tabs 边线接上 */
}
.unit-tabs .unit-tab:hover {
  background: var(--accent-soft);
  color: var(--ink);
}
.unit-tabs .unit-tab.current {
  background: var(--card);
  color: var(--ink);
  font-weight: 700;
  border-bottom-color: var(--card);
}
```

- [ ] **Step 5: 跑测试 + tsc**

```bash
npx vitest run src/components/UnitTabs.test.tsx && npx tsc -b
```
Expected: 3 passed,tsc 干净。

- [ ] **Step 6: 跑全套 + build**

```bash
npm run test:ci && npm run build
```
Expected: 79/79,build 干净。

- [ ] **Step 7: 提交**

```bash
git add -A && git commit -m "feat(components): add UnitTabs for multi-unit switching"
```

---

## Task 4: App 重构,支持多单元切换

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`

**Steps:**

- [ ] **Step 1: 改 `src/App.tsx` — 完整替换内容**

```tsx
import { useEffect, useReducer, useState } from 'react';
import { course } from './data';
import { subscribeProgress } from './lib/progress';
import { ProgressBar } from './components/ProgressBar';
import { Sidebar } from './components/Sidebar';
import { ConceptPage } from './components/ConceptPage';
import { UnitTabs } from './components/UnitTabs';

// hash 形如 `#/unit-id/concept-id`;向后兼容旧版只有 concept-id 的 hash
function readHash(): { unitId: string | null; conceptId: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw) return { unitId: null, conceptId: null };
  const parts = raw.split('/');
  if (parts.length === 1) return { unitId: null, conceptId: parts[0] || null };
  return { unitId: parts[0] || null, conceptId: parts[1] || null };
}

export function App() {
  const initialUnitId = (() => {
    const { unitId, conceptId } = readHash();
    if (unitId && course.units.some((u) => u.id === unitId)) return unitId;
    // 旧 hash:只给了 concept-id,找哪个 unit 含这个 concept
    if (conceptId) {
      const u = course.units.find((u) => u.concepts.some((c) => c.id === conceptId));
      if (u) return u.id;
    }
    return course.units[0].id;
  })();
  const [selectedUnitId, setSelectedUnitId] = useState<string>(initialUnitId);

  const currentUnit = course.units.find((u) => u.id === selectedUnitId) ?? course.units[0];
  const conceptIds = currentUnit.concepts.map((c) => c.id);

  const initialConceptId = (() => {
    const { conceptId } = readHash();
    if (conceptId && conceptIds.includes(conceptId)) return conceptId;
    return conceptIds[0] ?? '';
  })();
  const [currentConceptId, setCurrentConceptId] = useState<string>(initialConceptId);

  const [, forceRerender] = useReducer((x: number) => x + 1, 0);
  useEffect(() => subscribeProgress(forceRerender), []);

  // 单元切换:重置到该单元第一个概念
  function selectUnit(id: string) {
    const u = course.units.find((u) => u.id === id);
    if (!u) return;
    setSelectedUnitId(id);
    setCurrentConceptId(u.concepts[0]?.id ?? '');
  }

  // hash 同步
  useEffect(() => {
    window.location.hash = `#/${selectedUnitId}/${currentConceptId}`;
  }, [selectedUnitId, currentConceptId]);

  useEffect(() => {
    const onHash = () => {
      const { unitId, conceptId } = readHash();
      if (unitId && course.units.some((u) => u.id === unitId)) {
        const u = course.units.find((u) => u.id === unitId)!;
        setSelectedUnitId(unitId);
        if (conceptId && u.concepts.some((c) => c.id === conceptId)) {
          setCurrentConceptId(conceptId);
        }
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (currentUnit.concepts.length === 0) {
    return (
      <div className="app">
        <UnitTabs units={course.units} currentId={selectedUnitId} onSelect={selectUnit} />
        <div className="app-body">
          <main className="content">
            <p style={{ padding: 24, color: 'var(--muted)' }}>这个单元还没有内容(开发中)。换一个单元试试。</p>
          </main>
        </div>
      </div>
    );
  }

  const index = Math.max(0, conceptIds.indexOf(currentConceptId));
  const concept = currentUnit.concepts[index];

  return (
    <div className="app">
      <ProgressBar unitTitle={currentUnit.title} currentIndex={index} total={currentUnit.concepts.length} />
      <UnitTabs units={course.units} currentId={selectedUnitId} onSelect={selectUnit} />
      <div className="app-body">
        <Sidebar concepts={currentUnit.concepts} currentId={currentConceptId} onSelect={setCurrentConceptId} />
        <main className="content">
          <ConceptPage
            concept={concept}
            hasPrev={index > 0}
            hasNext={index < currentUnit.concepts.length - 1}
            onPrev={() => setCurrentConceptId(conceptIds[index - 1])}
            onNext={() => setCurrentConceptId(conceptIds[index + 1])}
          />
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 改 `src/App.test.tsx` — 完整替换**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

test('默认显示第一个单元的第一个概念', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: '为什么要有负数' })).toBeInTheDocument();
});

test('UnitTabs 列出所有单元', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: '正负数初步' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /几何小实践/ })).toBeInTheDocument();
});

test('点击几何 tab 切到几何单元(此时单元为空 → 显示"开发中"提示)', async () => {
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: /几何小实践/ }));
  expect(screen.getByText(/开发中|还没有内容/)).toBeInTheDocument();
});

test('点击侧栏概念条目切到该概念', async () => {
  render(<App />);
  // 第一个单元仍然只有 1 个概念可见,所以点它不会改变状态;只验不报错
  await userEvent.click(screen.getByRole('button', { name: /为什么要有负数/ }));
  expect(screen.getByRole('heading', { name: '为什么要有负数' })).toBeInTheDocument();
});
```

注:第 3 个测试假设当前几何单元 `concepts` 数组仍为空(Tasks 9-13 之前)。**Task 13 完成后第 3 个测试会自动失效**(因为那时几何单元有内容了)— Task 14 走查里会把这个测试更新成"切到几何单元后看到几何单元第一个概念的标题"。

- [ ] **Step 3: 跑测试**

```bash
npx vitest run src/App.test.tsx
```
Expected: 4 passed。

- [ ] **Step 4: 跑全套 + build**

```bash
npm run test:ci && npm run build
```
Expected: 83/83,build 干净。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat(app): unit selector with UnitTabs + hash routing extended"
```

---

## Task 5: ShapeMorph widget(TDD)— 3 种模式参数化

**Files:**
- Create: `src/widgets/ShapeMorph.tsx`
- Create: `src/widgets/ShapeMorph.test.tsx`

**Steps:**

- [ ] **Step 1: 写失败测试 `src/widgets/ShapeMorph.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShapeMorph } from './ShapeMorph';

test('parallelogramToRect:初始显示 ▶ "看怎么变"按钮和"重新放一遍"按钮', () => {
  render(<ShapeMorph mode="parallelogramToRect" base={160} height={80} slant={40} labelBase="5 cm" labelHeight="3 cm" />);
  expect(screen.getByRole('button', { name: /看怎么变|▶/ })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /重新放一遍|⟲|重置/ })).toBeInTheDocument();
});

test('parallelogramToRect:点 ▶ 后 data-phase 切到 final', async () => {
  render(<ShapeMorph mode="parallelogramToRect" base={160} height={80} slant={40} />);
  const root = screen.getByTestId('shape-morph');
  expect(root).toHaveAttribute('data-phase', 'initial');
  await userEvent.click(screen.getByRole('button', { name: /看怎么变|▶/ }));
  expect(root).toHaveAttribute('data-phase', 'final');
});

test('parallelogramToRect:点 ⟲ 后回到 initial', async () => {
  render(<ShapeMorph mode="parallelogramToRect" base={160} height={80} slant={40} />);
  await userEvent.click(screen.getByRole('button', { name: /看怎么变|▶/ }));
  await userEvent.click(screen.getByRole('button', { name: /重新放一遍|⟲|重置/ }));
  expect(screen.getByTestId('shape-morph')).toHaveAttribute('data-phase', 'initial');
});

test('parallelogramToRect:final 状态显示公式文字', async () => {
  render(<ShapeMorph mode="parallelogramToRect" base={160} height={80} slant={40} labelBase="5 cm" labelHeight="3 cm" />);
  await userEvent.click(screen.getByRole('button', { name: /看怎么变|▶/ }));
  expect(screen.getByText(/底\s*×\s*高/)).toBeInTheDocument();
});

test('triangleDoubled:final 状态显示"÷ 2"', async () => {
  render(<ShapeMorph mode="triangleDoubled" base={120} height={80} />);
  await userEvent.click(screen.getByRole('button', { name: /看怎么变|▶/ }));
  expect(screen.getByText(/÷\s*2/)).toBeInTheDocument();
});

test('trapezoidDoubled:final 状态显示"上底"和"下底"', async () => {
  render(<ShapeMorph mode="trapezoidDoubled" base={140} height={80} topBase={80} />);
  await userEvent.click(screen.getByRole('button', { name: /看怎么变|▶/ }));
  expect(screen.getByText(/上底.*下底|上底\s*\+\s*下底/)).toBeInTheDocument();
});
```

- [ ] **Step 2: 跑确认失败**

```bash
npx vitest run src/widgets/ShapeMorph.test.tsx
```
Expected: FAIL。

- [ ] **Step 3: 写实现 `src/widgets/ShapeMorph.tsx`**

```tsx
import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'shapeMorph' }>, 'kind'>;
type Phase = 'initial' | 'final';

const W = 360, H = 220;

export function ShapeMorph(props: Props) {
  const [phase, setPhase] = useState<Phase>('initial');
  const isFinal = phase === 'final';
  return (
    <div className="widget shape-morph" data-testid="shape-morph" data-phase={phase}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="割补法演示"
           style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }}>
        {props.mode === 'parallelogramToRect' && <ParallelogramScene {...props} isFinal={isFinal} />}
        {props.mode === 'triangleDoubled'    && <TriangleScene     {...props} isFinal={isFinal} />}
        {props.mode === 'trapezoidDoubled'   && <TrapezoidScene    {...props} isFinal={isFinal} />}
      </svg>
      <div className="shape-morph-controls" style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 10 }}>
        <button onClick={() => setPhase('final')} disabled={isFinal}>▶ 看怎么变</button>
        <button onClick={() => setPhase('initial')} disabled={!isFinal}>⟲ 重新放一遍</button>
      </div>
      {isFinal && <FormulaCaption mode={props.mode} {...props} />}
    </div>
  );
}

/* 几何场景:平行四边形 → 长方形 */
function ParallelogramScene({ base, height, slant = 30, labelBase, labelHeight, isFinal }:
  Props & { isFinal: boolean }) {
  // 把图形居中
  const totalW = base + (slant ?? 30);
  const cx = (W - totalW) / 2, cy = (H - height) / 2;
  // 切口在 x = cx + slant(从 TL 垂直下来到 bottom)
  const cutX = cx + slant;
  // 左边三角形:BL=(cx, cy+height), 切口下=(cx+slant, cy+height), TL=(cx+slant, cy)
  const leftTriPoints = `${cx},${cy + height} ${cx + slant},${cy + height} ${cx + slant},${cy}`;
  // 右边梯形:TL=(cx+slant, cy), TR=(cx+slant+base, cy), BR=(cx+base, cy+height), 切口下=(cx+slant, cy+height)
  const rightTrapPoints = `${cx + slant},${cy} ${cx + slant + base},${cy} ${cx + base},${cy + height} ${cx + slant},${cy + height}`;
  // final 状态:三角形向右平移 base
  const leftTriTransform = isFinal ? `translate(${base},0)` : 'translate(0,0)';
  return (
    <g>
      {/* 切线虚线(仅 initial) */}
      {!isFinal && (
        <line x1={cutX} y1={cy} x2={cutX} y2={cy + height} stroke="var(--muted)" strokeDasharray="4,3" />
      )}
      {/* 右边梯形(不动) */}
      <polygon points={rightTrapPoints} fill="rgba(47,125,79,0.18)" stroke="var(--accent)" strokeWidth="1.5" />
      {/* 左边三角形(动) */}
      <polygon points={leftTriPoints} fill="rgba(192,57,43,0.18)" stroke="var(--warn)" strokeWidth="1.5"
               style={{ transition: 'transform 800ms ease-out' }}
               transform={leftTriTransform} />
      {/* 底/高标注 */}
      {labelBase && <text x={cx + (slant + base) / 2 - (isFinal ? 0 : slant / 2)} y={cy + height + 18} textAnchor="middle" fontSize="12" fill="var(--muted)">底 = {labelBase}</text>}
      {labelHeight && <text x={cutX - 10} y={cy + height / 2} textAnchor="end" fontSize="12" fill="var(--muted)">高 = {labelHeight}</text>}
    </g>
  );
}

/* 三角形双拼 */
function TriangleScene({ base, height, labelBase, labelHeight, isFinal }: Props & { isFinal: boolean }) {
  const cx = (W - base) / 2;
  const cy = (H - height) / 2 + 20; // 整体下移让上面有空间放副本
  const apexX = cx + base * 0.35; // 偏左一点的三角形(非等腰)
  const apex = `${apexX},${cy}`;
  const bl = `${cx},${cy + height}`;
  const br = `${cx + base},${cy + height}`;
  const original = `${apex} ${bl} ${br}`;
  // 副本旋转 180° 关于 BR-apex 边中点;最终落在 (apex)-(base+apex_x, 0)-(base, h)
  // 用 transform 简化:把同一个三角形 rotate(180, midX, midY),midX/midY 为 BR-apex 边中点
  const midX = (cx + base + apexX) / 2;
  const midY = (cy + cy + height) / 2;
  const finalTransform = `rotate(180 ${midX} ${midY})`;
  // initial 时副本透明且偏右上
  const initTransform = `${finalTransform} translate(80,-40)`;
  const copyTransform = isFinal ? finalTransform : initTransform;
  const copyOpacity = isFinal ? 0.85 : 0;
  return (
    <g>
      {/* 原三角形 */}
      <polygon points={original} fill="rgba(47,125,79,0.18)" stroke="var(--accent)" strokeWidth="1.5" />
      {/* 副本 */}
      <polygon points={original} fill="rgba(192,57,43,0.18)" stroke="var(--warn)" strokeWidth="1.5"
               style={{ transition: 'transform 800ms ease-out, opacity 600ms ease-out' }}
               transform={copyTransform} opacity={copyOpacity} />
      {/* 标注 */}
      {labelBase && <text x={cx + base / 2} y={cy + height + 18} textAnchor="middle" fontSize="12" fill="var(--muted)">底 = {labelBase}</text>}
      {labelHeight && <text x={cx - 10} y={cy + height / 2} textAnchor="end" fontSize="12" fill="var(--muted)">高 = {labelHeight}</text>}
    </g>
  );
}

/* 梯形双拼 */
function TrapezoidScene({ base, height, topBase = 60, labelBase, labelHeight, labelTopBase, isFinal }:
  Props & { isFinal: boolean }) {
  const cx = (W - base) / 2;
  const cy = (H - height) / 2 + 20;
  const tlX = cx + (base - topBase) / 2;
  const trX = cx + (base + topBase) / 2;
  const bl = `${cx},${cy + height}`;
  const br = `${cx + base},${cy + height}`;
  const tl = `${tlX},${cy}`;
  const tr = `${trX},${cy}`;
  const original = `${bl} ${br} ${tr} ${tl}`;
  // 旋转中心:BR-TR 中点
  const midX = (cx + base + trX) / 2;
  const midY = (cy + height + cy) / 2;
  const finalTransform = `rotate(180 ${midX} ${midY})`;
  const initTransform = `${finalTransform} translate(80,-40)`;
  const copyTransform = isFinal ? finalTransform : initTransform;
  const copyOpacity = isFinal ? 0.85 : 0;
  return (
    <g>
      <polygon points={original} fill="rgba(47,125,79,0.18)" stroke="var(--accent)" strokeWidth="1.5" />
      <polygon points={original} fill="rgba(192,57,43,0.18)" stroke="var(--warn)" strokeWidth="1.5"
               style={{ transition: 'transform 800ms ease-out, opacity 600ms ease-out' }}
               transform={copyTransform} opacity={copyOpacity} />
      {labelTopBase && <text x={(tlX + trX) / 2} y={cy - 6} textAnchor="middle" fontSize="12" fill="var(--muted)">上底 = {labelTopBase}</text>}
      {labelBase && <text x={cx + base / 2} y={cy + height + 18} textAnchor="middle" fontSize="12" fill="var(--muted)">下底 = {labelBase}</text>}
      {labelHeight && <text x={cx - 10} y={cy + height / 2} textAnchor="end" fontSize="12" fill="var(--muted)">高 = {labelHeight}</text>}
    </g>
  );
}

function FormulaCaption({ mode, labelBase, labelHeight, labelTopBase }:
  Pick<Props, 'mode' | 'labelBase' | 'labelHeight' | 'labelTopBase'>) {
  const b = labelBase ?? '底';
  const h = labelHeight ?? '高';
  const tb = labelTopBase ?? '上底';
  if (mode === 'parallelogramToRect') {
    return <p className="shape-morph-formula" style={{ textAlign: 'center', marginTop: 6, fontWeight: 700, color: 'var(--accent)' }}>
      平行四边形面积 = 底 × 高 = {b} × {h}
    </p>;
  }
  if (mode === 'triangleDoubled') {
    return <p className="shape-morph-formula" style={{ textAlign: 'center', marginTop: 6, fontWeight: 700, color: 'var(--accent)' }}>
      三角形面积 = 底 × 高 ÷ 2 = {b} × {h} ÷ 2
    </p>;
  }
  return <p className="shape-morph-formula" style={{ textAlign: 'center', marginTop: 6, fontWeight: 700, color: 'var(--accent)' }}>
    梯形面积 = (上底 + 下底) × 高 ÷ 2 = ({tb} + {b}) × {h} ÷ 2
  </p>;
}
```

- [ ] **Step 4: 跑测试**

```bash
npx vitest run src/widgets/ShapeMorph.test.tsx && npx tsc -b
```
Expected: 6 passed,tsc 干净。

- [ ] **Step 5: 跑全套 + build**

```bash
npm run test:ci && npm run build
```
Expected: 89/89,build 干净。

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat(widgets): add ShapeMorph (3-mode cut-and-rearrange animation)"
```

---

## Task 6: 把 ShapeMorph 接入 Widget 派发器

**Files:**
- Modify: `src/widgets/Widget.tsx`
- Modify: `src/widgets/Widget.test.tsx`

**Steps:**

- [ ] **Step 1: 改 `src/widgets/Widget.test.tsx`,在末尾加一个 case**

在现有测试 `getByText('（这个互动暂时还没做好）')` 那个之后追加:

```tsx
test('渲染 shapeMorph', () => {
  const spec: WidgetSpec = { kind: 'shapeMorph', mode: 'parallelogramToRect', base: 100, height: 60 };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('shape-morph')).toBeInTheDocument();
});
```

- [ ] **Step 2: 跑确认新测试失败**

```bash
npx vitest run src/widgets/Widget.test.tsx
```
Expected: 老 2 个 pass,新 1 个 fail(switch 还没识别)。

- [ ] **Step 3: 改 `src/widgets/Widget.tsx`,加 import 和 case**

在 `import { ScenarioCards } from './ScenarioCards';` 后加:

```tsx
import { ShapeMorph } from './ShapeMorph';
```

在 switch 的 `case 'scenarioCards':` 之后,`default:` 之前,加:

```tsx
    case 'shapeMorph':
      return <ShapeMorph {...spec} />;
```

- [ ] **Step 4: 跑 Widget 测试**

```bash
npx vitest run src/widgets/Widget.test.tsx
```
Expected: 3 passed。

- [ ] **Step 5: 跑全套 + build**

```bash
npm run test:ci && npm run build
```
Expected: 89/89(没新增,只是把已有的 ShapeMorph 通过派发器联通了),build 干净。

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat(widgets): wire ShapeMorph into dispatcher"
```

---

## Task 7: AreaUnitGrid widget(TDD)

**Files:**
- Create: `src/widgets/AreaUnitGrid.tsx`
- Create: `src/widgets/AreaUnitGrid.test.tsx`

**Steps:**

- [ ] **Step 1: 写失败测试 `src/widgets/AreaUnitGrid.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AreaUnitGrid } from './AreaUnitGrid';

const props = {
  bigSide: 1, bigUnit: 'm', bigAreaLabel: '1 m² (1m × 1m)',
  smallSide: 100, smallUnit: 'cm', smallAreaLabel: '10 000 cm² (100 × 100 个 1 cm²)',
  gridLinesPerSide: 10,
};

test('初始显示大格面积说明', () => {
  render(<AreaUnitGrid {...props} />);
  expect(screen.getByText(/1 m².*1m × 1m/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /放大|🔍/ })).toBeInTheDocument();
});

test('点"放大看里面"后显示小格面积说明', async () => {
  render(<AreaUnitGrid {...props} />);
  await userEvent.click(screen.getByRole('button', { name: /放大|🔍/ }));
  expect(screen.getByText(/10\s*000 cm²/)).toBeInTheDocument();
});

test('放大后能"缩回去"', async () => {
  render(<AreaUnitGrid {...props} />);
  await userEvent.click(screen.getByRole('button', { name: /放大|🔍/ }));
  await userEvent.click(screen.getByRole('button', { name: /缩回|⟲/ }));
  expect(screen.getByText(/1 m².*1m × 1m/)).toBeInTheDocument();
});

test('有 data-testid="area-unit-grid"', () => {
  render(<AreaUnitGrid {...props} />);
  expect(screen.getByTestId('area-unit-grid')).toBeInTheDocument();
});
```

- [ ] **Step 2: 跑确认失败**

```bash
npx vitest run src/widgets/AreaUnitGrid.test.tsx
```
Expected: FAIL。

- [ ] **Step 3: 写实现 `src/widgets/AreaUnitGrid.tsx`**

```tsx
import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'areaUnitGrid' }>, 'kind'>;

const W = 320, H = 320, PAD = 24;
const inner = W - PAD * 2;

export function AreaUnitGrid({ bigSide, bigUnit, bigAreaLabel, smallSide, smallUnit, smallAreaLabel, gridLinesPerSide }: Props) {
  const [zoomedIn, setZoomedIn] = useState(false);
  const lines = Array.from({ length: gridLinesPerSide - 1 }, (_, i) => (i + 1) * (inner / gridLinesPerSide));
  return (
    <div className="widget area-unit-grid" data-testid="area-unit-grid" style={{ maxWidth: 380, margin: '0 auto' }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="面积单位换算示意"
           style={{ width: '100%', height: 'auto', display: 'block' }}>
        {/* 大方格外框 */}
        <rect x={PAD} y={PAD} width={inner} height={inner} fill="rgba(47,125,79,0.10)" stroke="var(--accent)" strokeWidth="2" />
        {/* 边长标注 */}
        <text x={PAD + inner / 2} y={PAD - 8} textAnchor="middle" fontSize="12" fill="var(--ink)" fontWeight="600">
          {zoomedIn ? `${smallSide} ${smallUnit}` : `${bigSide} ${bigUnit}`}
        </text>
        <text x={PAD - 6} y={PAD + inner / 2} textAnchor="end" fontSize="12" fill="var(--ink)" fontWeight="600">
          {zoomedIn ? `${smallSide} ${smallUnit}` : `${bigSide} ${bigUnit}`}
        </text>
        {/* 细网格(放大状态出现) */}
        <g style={{ transition: 'opacity 400ms ease-out', opacity: zoomedIn ? 1 : 0 }}>
          {lines.map((d, i) => (
            <line key={`v${i}`} x1={PAD + d} y1={PAD} x2={PAD + d} y2={PAD + inner} stroke="var(--line)" strokeWidth="0.5" />
          ))}
          {lines.map((d, i) => (
            <line key={`h${i}`} x1={PAD} y1={PAD + d} x2={PAD + inner} y2={PAD + d} stroke="var(--line)" strokeWidth="0.5" />
          ))}
        </g>
        {/* 中心文字 */}
        <text x={W / 2} y={H / 2 - 6} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--accent)">
          {zoomedIn ? smallAreaLabel.split('(')[0].trim() : bigAreaLabel.split('(')[0].trim()}
        </text>
        <text x={W / 2} y={H / 2 + 14} textAnchor="middle" fontSize="11" fill="var(--muted)">
          {zoomedIn
            ? (smallAreaLabel.match(/\((.*)\)/)?.[1] ?? '')
            : (bigAreaLabel.match(/\((.*)\)/)?.[1] ?? '')}
        </text>
      </svg>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 10 }}>
        <button onClick={() => setZoomedIn(true)} disabled={zoomedIn}>🔍 放大看里面</button>
        <button onClick={() => setZoomedIn(false)} disabled={!zoomedIn}>⟲ 缩回去</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 跑测试 + tsc**

```bash
npx vitest run src/widgets/AreaUnitGrid.test.tsx && npx tsc -b
```
Expected: 4 passed,tsc 干净。

- [ ] **Step 5: 跑全套 + build**

```bash
npm run test:ci && npm run build
```
Expected: 93/93,build 干净。

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat(widgets): add AreaUnitGrid (m² ↔ cm² zoom illustration)"
```

---

## Task 8: 把 AreaUnitGrid 接入 Widget 派发器

**Files:**
- Modify: `src/widgets/Widget.tsx`
- Modify: `src/widgets/Widget.test.tsx`

**Steps:**

- [ ] **Step 1: 改 `src/widgets/Widget.test.tsx`,加 case**

在末尾加:

```tsx
test('渲染 areaUnitGrid', () => {
  const spec: WidgetSpec = { kind: 'areaUnitGrid', bigSide: 1, bigUnit: 'm', bigAreaLabel: '1 m²', smallSide: 100, smallUnit: 'cm', smallAreaLabel: '10000 cm²', gridLinesPerSide: 10 };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('area-unit-grid')).toBeInTheDocument();
});
```

- [ ] **Step 2: 跑确认新测试失败**

Run: `npx vitest run src/widgets/Widget.test.tsx`
Expected: 3 pass,1 fail。

- [ ] **Step 3: 改 `src/widgets/Widget.tsx`,加 import + case**

`import { AreaUnitGrid } from './AreaUnitGrid';`(放在其他 import 后)

`case 'shapeMorph':` 之后、`default:` 之前加:

```tsx
    case 'areaUnitGrid':
      return <AreaUnitGrid {...spec} />;
```

- [ ] **Step 4: 跑 Widget 测试 + 全套 + build**

```bash
npx vitest run src/widgets/Widget.test.tsx && npm run test:ci && npm run build
```
Expected: 4 passed,93/93,build 干净。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat(widgets): wire AreaUnitGrid into dispatcher"
```

---

## Task 9: 概念 1 数据 — 平行四边形的面积

**Files:**
- Create: `src/data/unit-geometry/concept-1-parallelogram.ts`
- Modify: `src/data/unit-geometry/index.ts`

**Steps:**

- [ ] **Step 1: 创建 `src/data/unit-geometry/concept-1-parallelogram.ts`**

```ts
import type { Concept } from '../../lib/types';

export const conceptParallelogram: Concept = {
  id: 'parallelogram-area',
  title: '平行四边形的面积',
  goal: '平行四边形面积 = **底 × 高**(与底垂直的那条高,不是邻边!);理解是因为把右边一块剪下来挪到左边,就拼成了等积长方形。',
  scenario: {
    text:
      '上海街上很多地砖是方方正正的长方形或正方形,这种面积好算 — 长 × 宽。但有些地砖、人行道分隔块,看起来是"斜着的方框",两组对边平行,叫平行四边形 — 这种面积怎么算?\n' +
      '猜一猜:还是长 × 宽吗?还是底 × 邻边?今天我们用"剪一剪、挪一挪"的办法,让平行四边形变成等积的长方形,公式自然就出来了。',
  },
  explain: [
    { type: 'p', text: '平行四边形不是长方形,但很像 — 两组对边平行,只是整个图形"斜"了一点。' },
    { type: 'callout', text: '关键预防:**面积 ≠ 底 × 邻边!** 底要乘的是与它**垂直**的那条**高**,不是斜着的那条边。' },
    { type: 'table',
      headers: ['形状', '面积公式', '关键'],
      rows: [
        ['正方形', '边长 × 边长', '四条边都相等,四个角都是直角'],
        ['长方形', '长 × 宽', '对边相等,四个角都是直角'],
        ['平行四边形', '底 × 高', '两组对边平行;高必须**垂直于底**,不是邻边'],
      ] },
    { type: 'p', text: '为什么是底 × 高?下面这个动画看完就懂 — 把平行四边形右边一块剪下来,挪到左边,正好拼成一个等积的长方形。长方形的长 = 平行四边形的底,长方形的宽 = 平行四边形的高。所以面积 = 底 × 高。' },
  ],
  demo: {
    intro: '点 ▶ 看怎么剪、怎么挪。挪完之后,看长方形的长和宽分别是平行四边形的什么。',
    widget: { kind: 'shapeMorph', mode: 'parallelogramToRect', base: 160, height: 80, slant: 40, labelBase: '5', labelHeight: '3' },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'choice',
      stem: '平行四边形的面积公式是?',
      options: ['底 × 邻边', '底 × 高', '长 × 宽', '边长 × 边长'],
      answerIndex: 1,
      explain: '底 × 高 = 平行四边形面积。这里的"高"是**与底垂直**的那条线段,不是斜着的邻边。' },
    { id: 'q2', level: 'base', kind: 'fill',
      stem: '一个平行四边形,底 6 cm、高 4 cm,面积 = ＿＿ cm²',
      answer: '24',
      explain: '底 × 高 = 6 × 4 = 24 cm²。' },
    { id: 'q3', level: 'base', kind: 'choice',
      stem: '一个平行四边形,底 5 cm,邻边 3 cm,高 2 cm,面积是?',
      options: ['15 cm²', '10 cm²', '30 cm²', '6 cm²'],
      answerIndex: 1,
      explain: '陷阱:邻边 3 cm 不是高!高是与底**垂直**的那条 2 cm。\n面积 = 底 × 高 = 5 × 2 = 10 cm²。\n如果按"5 × 3 = 15"算,就把邻边当高了 — 这是平行四边形最常见的错。' },
    { id: 'q4', level: 'base', kind: 'fill',
      stem: '一个平行四边形面积 48 cm²,底 8 cm,高是 ＿＿ cm。',
      answer: '6',
      explain: '反过来用公式:高 = 面积 ÷ 底 = 48 ÷ 8 = 6 cm。' },
    { id: 'q5', level: 'base', kind: 'truefalse',
      stem: '"平行四边形的面积总是比同底同高的长方形大。"对还是错?',
      answer: false,
      explain: '错!通过"剪一剪、挪一挪",同底同高的平行四边形和长方形是**完全等积**的 — 一样大,不大也不小。' },
    { id: 'q6', level: 'base', kind: 'choice',
      stem: '下面哪个图形的面积 = 底 × 高?',
      options: ['圆', '三角形', '平行四边形', '梯形'],
      answerIndex: 2,
      explain: '只有平行四边形(包括长方形、正方形这两个特例)是 底 × 高。三角形和梯形都要再 ÷ 2,圆是另一个公式。' },
    { id: 'q7', level: 'plus', kind: 'choice',
      stem: '一个正方形的**周长**是 16 cm。它的**面积**是多少?',
      options: ['16 cm²', '8 cm²', '32 cm²', '4 cm²'],
      answerIndex: 0,
      explain: '陷阱:周长和面积是两个不同的量,别看到 16 就直接填!\n先算边长:周长 = 4 × 边长 = 16,所以边长 = 4 cm。\n再算面积:边长 × 边长 = 4 × 4 = 16 cm²。\n数字巧合也是 16,但**单位**不同 — 周长是 cm(走一圈的长度),面积是 cm²(里面的大小)。区分"走一圈"还是"填里面"。' },
    { id: 'q8', level: 'plus', kind: 'fill',
      stem: '上海某小区一块平行四边形菜地,底 12 m、高 8 m。施肥要求每平方米一勺,这块地至少要 ＿＿ 勺。',
      answer: '96',
      explain: '先算面积:底 × 高 = 12 × 8 = 96 m²。每平方米一勺,所以 96 勺。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:平行四边形面积为什么是底×高,不是底×邻边?用自己的话讲一遍"剪了挪一下变成长方形"。',
};
```

- [ ] **Step 2: 改 `src/data/unit-geometry/index.ts`,import + 加入 concepts**

```ts
import type { Unit } from '../../lib/types';
import { conceptParallelogram } from './concept-1-parallelogram';

export const unitGeometry: Unit = {
  id: 'geometry',
  title: '几何小实践(面积)',
  intro: '生活里到处是各种形状 — 地砖、菜地、田字格本、上海弄堂、操场。这一单元学怎么算它们的"面积"(填里面 vs 走一圈),还要看懂"为什么"面积公式是那样,而不是死记硬背。最后还把跟单位有关的大坑(1 m² ≠ 100 cm²)讲清楚。',
  concepts: [
    conceptParallelogram,
  ],
};
```

- [ ] **Step 3: 跑 tsc + 测试 + build**

```bash
npx tsc -b && npm run test:ci && npm run build
```
Expected: tsc 干净、93/93、build 干净。

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat(data): geometry concept 1 (parallelogram area)"
```

---

## Task 10: 概念 2 数据 — 三角形的面积

**Files:**
- Create: `src/data/unit-geometry/concept-2-triangle.ts`
- Modify: `src/data/unit-geometry/index.ts`

**Steps:**

- [ ] **Step 1: 创建 `src/data/unit-geometry/concept-2-triangle.ts`**

```ts
import type { Concept } from '../../lib/types';

export const conceptTriangle: Concept = {
  id: 'triangle-area',
  title: '三角形的面积',
  goal: '三角形面积 = **底 × 高 ÷ 2**;理解是因为两个相同的三角形能拼成一个平行四边形,所以一个三角形是一半。',
  scenario: {
    text:
      '红领巾是三角形,小区花圃也常常是三角形,操场跑道弯道里的标志线也是三角形。三角形的面积怎么算?\n' +
      '试试看:用一张长方形纸,沿对角线剪开 — 你得到两个完全相同的三角形。它们加起来正好是这张长方形纸的面积。所以一个三角形是长方形的一半。这个"一半"的关键就是公式里的"÷ 2"。',
  },
  explain: [
    { type: 'p', text: '三角形面积 = 底 × 高 ÷ 2。先记公式,再看为什么。' },
    { type: 'p', text: '把同一个三角形复制一份,旋转 180° 拼上去,正好是一个平行四边形(底和高都跟原三角形一样)。所以一个三角形 = 平行四边形面积 ÷ 2 = (底 × 高) ÷ 2。' },
    { type: 'callout', text: '关键陷阱:**别忘了 ÷ 2!** 三角形比平行四边形多一个"÷2"。看到三角形 → 写公式 → 立刻提醒自己 ÷ 2。' },
    { type: 'table',
      headers: ['形状', '面积公式'],
      rows: [
        ['平行四边形', '底 × 高'],
        ['三角形', '底 × 高 ÷ 2'],
      ] },
  ],
  demo: {
    intro: '点 ▶ 看怎么"拼" — 把同一个三角形旋转 180° 拼上去,变成平行四边形。这就证明了为什么要 ÷ 2。',
    widget: { kind: 'shapeMorph', mode: 'triangleDoubled', base: 140, height: 80, labelBase: '7', labelHeight: '4' },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'choice',
      stem: '三角形的面积公式是?',
      options: ['底 × 高', '底 × 高 ÷ 2', '(上底+下底) × 高', '边长 × 边长'],
      answerIndex: 1,
      explain: '底 × 高 ÷ 2。比平行四边形多一个 ÷ 2,因为两个相同三角形拼起来才是一个平行四边形。' },
    { id: 'q2', level: 'base', kind: 'fill',
      stem: '一个三角形,底 8 cm、高 5 cm,面积 = ＿＿ cm²',
      answer: '20',
      explain: '底 × 高 ÷ 2 = 8 × 5 ÷ 2 = 20 cm²。\n陷阱预防:如果不 ÷ 2,会算成 40 — 错!' },
    { id: 'q3', level: 'base', kind: 'truefalse',
      stem: '"三角形面积 = 底 × 高。"对还是错?',
      answer: false,
      explain: '错!三角形面积 = 底 × 高 **÷ 2**。漏了 ÷ 2 就把三角形当成了平行四边形。' },
    { id: 'q4', level: 'base', kind: 'fill',
      stem: '一个直角三角形,两条直角边分别是 6 cm 和 6 cm。面积 = ＿＿ cm²',
      answer: '18',
      explain: '直角三角形的两条直角边可以互为底和高(它们互相垂直)。\n面积 = 6 × 6 ÷ 2 = 18 cm²。' },
    { id: 'q5', level: 'base', kind: 'choice',
      stem: '与底 6 cm、高 4 cm 的平行四边形同底同高的三角形,面积是?',
      options: ['24 cm²', '12 cm²', '6 cm²', '48 cm²'],
      answerIndex: 1,
      explain: '平行四边形面积 = 6 × 4 = 24。同底同高的三角形 = 平行四边形的一半 = 24 ÷ 2 = 12 cm²。' },
    { id: 'q6', level: 'base', kind: 'truefalse',
      stem: '"同一个三角形,选不同的边当底,算出来的面积一样。"对还是错?',
      answer: true,
      explain: '对。一个三角形只有一个面积值。换底当然要换对应的高(那条边上的高),但最终算出来的面积是同一个数。' },
    { id: 'q7', level: 'plus', kind: 'choice',
      stem: '一个直角三角形:两条直角边长 3 和 4,斜边长 5。它的面积是?',
      options: ['6', '7.5', '10', '12'],
      answerIndex: 0,
      explain: '直角三角形里,两条**直角边**是互相垂直的,可以直接当底和高。\n面积 = 3 × 4 ÷ 2 = 6。\n陷阱:用斜边 5 当底就要找到斜边上的高(不是 3 也不是 4),很麻烦 — 用直角边最直接。' },
    { id: 'q8', level: 'plus', kind: 'fill',
      stem: '一条红领巾是等腰三角形,底 100 cm、高 33 cm。一条红领巾用布 ＿＿ cm²。',
      answer: '1650',
      explain: '底 × 高 ÷ 2 = 100 × 33 ÷ 2 = 3300 ÷ 2 = 1650 cm²。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:三角形面积为什么要 ÷ 2?用自己的话讲一遍"两个三角形拼成平行四边形"。',
};
```

- [ ] **Step 2: 改 `src/data/unit-geometry/index.ts`,加 import + 加进 concepts**

```ts
import type { Unit } from '../../lib/types';
import { conceptParallelogram } from './concept-1-parallelogram';
import { conceptTriangle } from './concept-2-triangle';

export const unitGeometry: Unit = {
  id: 'geometry',
  title: '几何小实践(面积)',
  intro: '生活里到处是各种形状 — 地砖、菜地、田字格本、上海弄堂、操场。这一单元学怎么算它们的"面积"(填里面 vs 走一圈),还要看懂"为什么"面积公式是那样,而不是死记硬背。最后还把跟单位有关的大坑(1 m² ≠ 100 cm²)讲清楚。',
  concepts: [
    conceptParallelogram,
    conceptTriangle,
  ],
};
```

- [ ] **Step 3: tsc + tests + build**

```bash
npx tsc -b && npm run test:ci && npm run build
```
Expected: 干净 + 93/93 + 干净。

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat(data): geometry concept 2 (triangle area)"
```

---

## Task 11: 概念 3 数据 — 梯形的面积

**Files:**
- Create: `src/data/unit-geometry/concept-3-trapezoid.ts`
- Modify: `src/data/unit-geometry/index.ts`

**Steps:**

- [ ] **Step 1: 创建 `src/data/unit-geometry/concept-3-trapezoid.ts`**

```ts
import type { Concept } from '../../lib/types';

export const conceptTrapezoid: Concept = {
  id: 'trapezoid-area',
  title: '梯形的面积',
  goal: '梯形面积 = **(上底 + 下底) × 高 ÷ 2**;理解是因为两个相同的梯形也能拼成一个平行四边形,平行四边形的底 = 上底 + 下底。',
  scenario: {
    text:
      '上海老弄堂的弄堂口、滑滑梯的侧面、河堤的剖面 — 都是"上面一条短、下面一条长,左右两条斜着"的形状,叫梯形。\n' +
      '梯形的面积怎么算?它跟三角形有点像 — 两个相同梯形也能拼成一个大的平行四边形,所以面积也是平行四边形的一半。但这次"平行四边形的底"有讲究 — 是上底加下底。',
  },
  explain: [
    { type: 'p', text: '梯形有三个关键长度:**上底**(上面那条短的)、**下底**(下面那条长的)、**高**(上底到下底的垂直距离)。' },
    { type: 'p', text: '面积公式:**(上底 + 下底) × 高 ÷ 2**。' },
    { type: 'callout', text: '为什么:两个相同的梯形,把一个旋转 180° 拼到另一个旁边,正好是一个平行四边形。平行四边形的底 = 上底 + 下底,高就是梯形的高。所以一个梯形 = 这个平行四边形的一半 = (上底+下底) × 高 ÷ 2。' },
    { type: 'table',
      headers: ['形状', '面积公式', '为什么'],
      rows: [
        ['平行四边形', '底 × 高', '剪开挪到另一边变长方形'],
        ['三角形',     '底 × 高 ÷ 2', '两个三角形拼成平行四边形'],
        ['梯形',       '(上底+下底) × 高 ÷ 2', '两个梯形拼成平行四边形'],
      ] },
  ],
  demo: {
    intro: '点 ▶ 看怎么拼 — 把同一个梯形旋转 180° 拼上去,变成一个平行四边形,它的底是"上底 + 下底"。',
    widget: { kind: 'shapeMorph', mode: 'trapezoidDoubled', base: 140, height: 80, topBase: 70, labelBase: '7', labelTopBase: '3', labelHeight: '4' },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'choice',
      stem: '梯形的面积公式是?',
      options: ['底 × 高', '(上底 + 下底) × 高 ÷ 2', '底 × 高 ÷ 2', '上底 × 下底 ÷ 2'],
      answerIndex: 1,
      explain: '(上底 + 下底) × 高 ÷ 2。两个上底下底先加起来,再乘高,再 ÷ 2。' },
    { id: 'q2', level: 'base', kind: 'fill',
      stem: '一个梯形,上底 4 cm、下底 6 cm、高 5 cm,面积 = ＿＿ cm²',
      answer: '25',
      explain: '(4 + 6) × 5 ÷ 2 = 10 × 5 ÷ 2 = 50 ÷ 2 = 25 cm²。' },
    { id: 'q3', level: 'base', kind: 'fill',
      stem: '一个等腰梯形,上底 10 cm、下底 20 cm、高 8 cm,面积 = ＿＿ cm²',
      answer: '120',
      explain: '(10 + 20) × 8 ÷ 2 = 30 × 8 ÷ 2 = 240 ÷ 2 = 120 cm²。' },
    { id: 'q4', level: 'base', kind: 'truefalse',
      stem: '"如果上底等于下底,梯形就变成平行四边形了。"对还是错?',
      answer: true,
      explain: '对。上底 = 下底意味着两组对边都平行了,这就是平行四边形(梯形里的特例)。' },
    { id: 'q5', level: 'base', kind: 'choice',
      stem: '已知一个梯形:上底 5 cm,下底 8 cm,两腰长 4 cm 和 5 cm。能直接算面积吗?',
      options: ['能,(5+8)×4÷2', '能,(5+8)×5÷2', '不能,缺"高"', '不能,缺"上底"'],
      answerIndex: 2,
      explain: '陷阱:两条**腰**不是高!腰是斜着的两条边;高是上底到下底的**垂直**距离。\n题里没给高,所以不能直接算。' },
    { id: 'q6', level: 'base', kind: 'fill',
      stem: '一个梯形,上底加下底 = 18 cm,高 = 4 cm。面积 = ＿＿ cm²',
      answer: '36',
      explain: '不用分开算上底和下底,直接代:(上底+下底) × 高 ÷ 2 = 18 × 4 ÷ 2 = 36 cm²。' },
    { id: 'q7', level: 'plus', kind: 'fill',
      stem: '上海某老弄堂入口呈梯形,上底 2 m、下底 3 m、纵深 5 m(纵深就是高)。地面铺地砖每平米 80 元,铺完地面要 ＿＿ 元。',
      answer: '1000',
      explain: '先算面积:(2+3) × 5 ÷ 2 = 25 ÷ 2 = 12.5 m²。\n再乘单价:12.5 × 80 = 1000 元。' },
    { id: 'q8', level: 'plus', kind: 'choice',
      stem: '一个梯形面积 30 cm²,上底 4 cm,下底 6 cm。它的高是多少 cm?',
      options: ['3', '6', '12', '30'],
      answerIndex: 1,
      explain: '反过来用公式:(4+6) × h ÷ 2 = 30 → 10h = 60 → h = 6 cm。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:三角形、梯形、平行四边形,公式里有什么共同点和不同点?为什么三角形和梯形都要 ÷ 2?',
};
```

- [ ] **Step 2: 改 `src/data/unit-geometry/index.ts` — 加 import + 加进数组(在 conceptTriangle 后)**

```ts
import type { Unit } from '../../lib/types';
import { conceptParallelogram } from './concept-1-parallelogram';
import { conceptTriangle } from './concept-2-triangle';
import { conceptTrapezoid } from './concept-3-trapezoid';

export const unitGeometry: Unit = {
  id: 'geometry',
  title: '几何小实践(面积)',
  intro: '生活里到处是各种形状 — 地砖、菜地、田字格本、上海弄堂、操场。这一单元学怎么算它们的"面积"(填里面 vs 走一圈),还要看懂"为什么"面积公式是那样,而不是死记硬背。最后还把跟单位有关的大坑(1 m² ≠ 100 cm²)讲清楚。',
  concepts: [
    conceptParallelogram,
    conceptTriangle,
    conceptTrapezoid,
  ],
};
```

- [ ] **Step 3: tsc + tests + build**

Run: `npx tsc -b && npm run test:ci && npm run build`
Expected: 干净 + 93/93 + 干净。

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat(data): geometry concept 3 (trapezoid area)"
```

---

## Task 12: 概念 4 数据 — 面积单位换算

**Files:**
- Create: `src/data/unit-geometry/concept-4-area-units.ts`
- Modify: `src/data/unit-geometry/index.ts`

**Steps:**

- [ ] **Step 1: 创建 `src/data/unit-geometry/concept-4-area-units.ts`**

```ts
import type { Concept } from '../../lib/types';

export const conceptAreaUnits: Concept = {
  id: 'area-units',
  title: '面积单位换算',
  goal: '记住:**1 m² = 10 000 cm²**(不是 100!),**1 公顷 = 10 000 m²**,**1 km² = 100 公顷**;核心直觉:**边长 ×10,面积 ×100**(二维)。',
  scenario: {
    text:
      '奶奶问你:"上海人均住房 30 平方米,合多少平方厘米?"\n' +
      '你脱口而出:"30 × 100 = 3 000 cm²"——错!正确答案是 300 000 cm²。差了 100 倍!\n' +
      '这是为什么?长度单位 1 m = 100 cm,但**面积**单位 1 m² ≠ 100 cm²。今天搞清楚这个坑。',
  },
  explain: [
    { type: 'p', text: '长度单位换算:1 m = 100 cm,这是**一维**的(线一条);1 km = 1 000 m;1 m = 10 dm。' },
    { type: 'callout', text: '面积单位换算是**二维**的!1 m² ≠ 100 cm²,而是 **10 000 cm²**。为什么?\n因为 1 m² = 1 m × 1 m = 100 cm × 100 cm = **10 000 cm²**。边长是 100 倍,面积是 100 × 100 = 10 000 倍。' },
    { type: 'p', text: '记法:**边长换算 ×100,面积换算就 ×100 × 100 = ×10 000**。\n类似地:1 公顷 = 1 个边长 100 m 的正方形的面积 = 10 000 m²;1 km² = 1 个边长 1000 m 的正方形 = 1 000 000 m² = 100 公顷。' },
    { type: 'table',
      headers: ['面积单位', '是多少 m²', '常用在哪儿'],
      rows: [
        ['1 cm²',  '0.0001 m²', '田字格本封面、邮票'],
        ['1 dm²',  '0.01 m²',   '一张报纸大小'],
        ['1 m²',   '1 m²',      '一平米地板'],
        ['1 公顷',  '10 000 m²', '操场、小区绿地'],
        ['1 km²',  '1 000 000 m²', '上海某街道、行政区面积'],
      ] },
  ],
  demo: {
    intro: '看下面这个大方格 — 1 m × 1 m = 1 m²。点"放大看里面",看清它实际上被切成了多少个 1 cm² 的小格。',
    widget: { kind: 'areaUnitGrid', bigSide: 1, bigUnit: 'm', bigAreaLabel: '1 m² (1m × 1m)', smallSide: 100, smallUnit: 'cm', smallAreaLabel: '10 000 cm² (100 × 100 个 1 cm²)', gridLinesPerSide: 10 },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill',
      stem: '1 m² = ＿＿ cm²',
      answer: '10000',
      explain: '1 m × 1 m = 100 cm × 100 cm = 10 000 cm²。注意是 10 000,不是 100。' },
    { id: 'q2', level: 'base', kind: 'truefalse',
      stem: '"1 m² = 100 cm²。"对还是错?',
      answer: false,
      explain: '错!这是最常见的错。\n1 m² = 10 000 cm²。因为边长 ×100,面积要 ×100×100 = ×10 000。' },
    { id: 'q3', level: 'base', kind: 'fill',
      stem: '1 公顷 = ＿＿ m²',
      answer: '10000',
      explain: '1 公顷 = 1 个 100m × 100m 的正方形 = 100 × 100 = 10 000 m²。' },
    { id: 'q4', level: 'base', kind: 'fill',
      stem: '50 000 cm² = ＿＿ m²',
      answer: '5',
      explain: '50 000 ÷ 10 000 = 5 m²(因为 1 m² = 10 000 cm²,所以从 cm² 到 m² 要 ÷ 10 000)。' },
    { id: 'q5', level: 'base', kind: 'choice',
      stem: '一块操场约 1 公顷,合多少平方米?',
      options: ['100', '1 000', '10 000', '100 000'],
      answerIndex: 2,
      explain: '1 公顷 = 10 000 m²。一块 100m × 100m 的方形地块。' },
    { id: 'q6', level: 'base', kind: 'fill',
      stem: '一个客厅 24 m²,合 ＿＿ cm²',
      answer: '240000',
      explain: '24 m² × 10 000 = 240 000 cm²。每个 m² 都是 10 000 cm²。' },
    { id: 'q7', level: 'plus', kind: 'choice',
      stem: '把 3 m² 换算成 cm²。',
      options: ['300', '3 000', '30 000', '30 000(错填) / 应是 ___ '],
      answerIndex: 2,
      explain: '陷阱:别只 ×100!\n3 m² = 3 × 10 000 = 30 000 cm²。\n常见错:把边长换算的 ×100 套到面积上,得 3 × 100 = 300 cm² — 错!' },
    { id: 'q8', level: 'plus', kind: 'fill',
      stem: '上海某菜地 长 50 m、宽 20 m,合多少公顷?(填到小数点后一位)',
      answer: '0.1',
      explain: '先算面积:50 × 20 = 1 000 m²。\n再换公顷:1 公顷 = 10 000 m²,所以 1 000 m² = 1 000 ÷ 10 000 = 0.1 公顷。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:为什么 1 m² ≠ 100 cm²?边长是 100 倍,面积为什么是 10 000 倍?',
};
```

- [ ] **Step 2: 改 `src/data/unit-geometry/index.ts`**

加 import + push 进数组,在 conceptTrapezoid 后:

```ts
import { conceptAreaUnits } from './concept-4-area-units';
// ... in concepts array:
    conceptTrapezoid,
    conceptAreaUnits,
```

- [ ] **Step 3: tsc + tests + build**

Run: `npx tsc -b && npm run test:ci && npm run build`
Expected: 干净 + 93/93 + 干净。

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat(data): geometry concept 4 (area unit conversion)"
```

---

## Task 13: 概念 5 数据 — 综合应用

**Files:**
- Create: `src/data/unit-geometry/concept-5-apply.ts`
- Modify: `src/data/unit-geometry/index.ts`

**Steps:**

- [ ] **Step 1: 创建 `src/data/unit-geometry/concept-5-apply.ts`**

```ts
import type { Concept } from '../../lib/types';

export const conceptAreaApply: Concept = {
  id: 'area-apply',
  title: '综合应用 — 看图选公式 + 算面积',
  goal: '看到生活里的图形(地砖、菜地、田字格本、上海弄堂、红领巾、小区花圃),会**①认出是什么形状、②选对公式、③套数字算、④不掉陷阱**。',
  scenario: {
    text:
      '前面 4 节学了平行四边形、三角形、梯形,还把面积单位的坑挖明白了。这节做个"大集合" — 给一组生活中的图形,你要一眼认出形状、套对公式、算出来。\n' +
      '记住三个最容易掉的坑:① 邻边当成高(平行四边形);② 三角形 / 梯形忘了 ÷ 2;③ 单位换算用错(平方单位不是 ×100)。',
  },
  explain: [
    { type: 'p', text: '解题三步法:**① 先看形状选公式 → ② 再确认尺寸找对(底/高/上底/下底) → ③ 最后算 + 写单位**。' },
    { type: 'table',
      headers: ['看到什么形状', '用哪个公式'],
      rows: [
        ['四个角都是直角的方块',  '长 × 宽 (正方形是 边长 × 边长)'],
        ['对边平行但整体倾斜',    '底 × 高'],
        ['三个角(三个顶点)',     '底 × 高 ÷ 2'],
        ['上下两条平行一对不平行', '(上底+下底) × 高 ÷ 2'],
      ] },
    { type: 'callout', text: '三大陷阱回顾:\n① 平行四边形:**邻边不是高**,高要与底**垂直**\n② 三角形 / 梯形:**别忘了 ÷ 2**\n③ 单位换算:1 m² = **10 000** cm²(不是 100!),边长 ×100 → 面积 ×10 000' },
  ],
  demo: {
    intro: '一组生活情境卡,每张:一个图形 + 给定尺寸,你算出面积。注意每张卡的"形状"和"尺寸单位",别套错公式、别忘除以 2、别在单位换算上栽跟头。',
    widget: { kind: 'scenarioCards', cards: [
      { prompt: '一块正方形地砖,边长 30 cm。面积是多少?(填数字,单位 cm²)', sign: '+', value: 900, unit: 'cm²' },
      { prompt: '田字格本封面,长 25 cm、宽 18 cm。面积?(单位 cm²)', sign: '+', value: 450, unit: 'cm²' },
      { prompt: '小区一块平行四边形菜地,底 8 m、高 5 m。面积?(单位 m²)', sign: '+', value: 40, unit: 'm²' },
      { prompt: '一条红领巾(三角形),底 100 cm、高 33 cm。面积?(单位 cm²)', sign: '+', value: 1650, unit: 'cm²' },
      { prompt: '上海弄堂口梯形地面,上底 2 m、下底 3 m、纵深 5 m。面积?(单位 m²,小数填到 .5)', sign: '+', value: 12.5, unit: 'm²' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill',
      stem: '正方形地砖边长 30 cm,面积 = ＿＿ cm²',
      answer: '900',
      explain: '30 × 30 = 900 cm²。正方形 = 边长 × 边长。' },
    { id: 'q2', level: 'base', kind: 'fill',
      stem: '长方形 桌面 长 1.2 m、宽 0.6 m,面积 = ＿＿ m²',
      answer: '0.72',
      explain: '1.2 × 0.6 = 0.72 m²。长 × 宽。' },
    { id: 'q3', level: 'base', kind: 'fill',
      stem: '平行四边形菜地,底 8 m、高 5 m。面积 = ＿＿ m²',
      answer: '40',
      explain: '底 × 高 = 8 × 5 = 40 m²。' },
    { id: 'q4', level: 'base', kind: 'fill',
      stem: '三角形花圃,底 6 m、高 4 m。面积 = ＿＿ m²',
      answer: '12',
      explain: '底 × 高 ÷ 2 = 6 × 4 ÷ 2 = 12 m²。三角形别忘了 ÷ 2!' },
    { id: 'q5', level: 'base', kind: 'fill',
      stem: '梯形河堤剖面,上底 5 m、下底 9 m、高 3 m。面积 = ＿＿ m²',
      answer: '21',
      explain: '(5 + 9) × 3 ÷ 2 = 14 × 3 ÷ 2 = 21 m²。' },
    { id: 'q6', level: 'base', kind: 'choice',
      stem: '一块 1 公顷的草坪,合多少平方米?',
      options: ['100', '1 000', '10 000', '100 000'],
      answerIndex: 2,
      explain: '1 公顷 = 10 000 m²。' },
    { id: 'q7', level: 'plus', kind: 'fill',
      stem: '一个"红绿灯型"图形:上半是 8 cm × 3 cm 的长方形,下半是底 8 cm、高 4 cm 的三角形。总面积 = ＿＿ cm²',
      answer: '40',
      explain: '上半长方形:8 × 3 = 24 cm²。\n下半三角形:8 × 4 ÷ 2 = 16 cm²。\n加起来:24 + 16 = 40 cm²。\n组合图形拆开来,分别算,再加。' },
    { id: 'q8', level: 'plus', kind: 'fill',
      stem: '一张 12 cm × 8 cm 的照片,贴在 1 m² 的相册纸上,这张照片占相册纸的 ＿＿ %(填整数百分比)',
      answer: '0.96',
      explain: '照片面积:12 × 8 = 96 cm²。\n相册纸面积:1 m² = 10 000 cm²。\n占比:96 / 10 000 = 0.0096 = 0.96%。\n陷阱:不能用长度比!长度比是 12 / 100 × 8 / 100,要算两次比,最后还是要做面积比。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:看到一个生活图形,你怎么"三步走"算出面积?三个最容易掉的坑分别是哪三个?',
};
```

- [ ] **Step 2: 改 `src/data/unit-geometry/index.ts`,加 import + push,得到 5 个 concept 都齐**

```ts
import type { Unit } from '../../lib/types';
import { conceptParallelogram } from './concept-1-parallelogram';
import { conceptTriangle } from './concept-2-triangle';
import { conceptTrapezoid } from './concept-3-trapezoid';
import { conceptAreaUnits } from './concept-4-area-units';
import { conceptAreaApply } from './concept-5-apply';

export const unitGeometry: Unit = {
  id: 'geometry',
  title: '几何小实践(面积)',
  intro: '生活里到处是各种形状 — 地砖、菜地、田字格本、上海弄堂、操场。这一单元学怎么算它们的"面积"(填里面 vs 走一圈),还要看懂"为什么"面积公式是那样,而不是死记硬背。最后还把跟单位有关的大坑(1 m² ≠ 100 cm²)讲清楚。',
  concepts: [
    conceptParallelogram,
    conceptTriangle,
    conceptTrapezoid,
    conceptAreaUnits,
    conceptAreaApply,
  ],
};
```

- [ ] **Step 3: tsc + tests + build**

```bash
npx tsc -b && npm run test:ci && npm run build
```
Expected: 干净 + 93/93 + 干净。

- [ ] **Step 4: 修 App.test.tsx 第 3 个测试 — 几何单元现在有内容了**

打开 `src/App.test.tsx`,找到 `test('点击几何 tab 切到几何单元...')` 这个测试,把它改成:

```tsx
test('点击几何 tab 切到几何单元(看到几何单元第一个概念标题)', async () => {
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: /几何小实践/ }));
  expect(screen.getByRole('heading', { name: '平行四边形的面积' })).toBeInTheDocument();
});
```

- [ ] **Step 5: 跑全套确认所有测试通过**

```bash
npm run test:ci && npm run build
```
Expected: 93/93,build 干净。

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat(data): geometry concept 5 (apply) + complete unit"
```

---

## Task 14: 整单元走查 + 验收

**Files:** 可能小改。

**Steps:**

- [ ] **Step 1: 跑全套测试 + build,记录最终数**

```bash
npm run test:ci && npm run build
```

- [ ] **Step 2: 走查 5 个概念文件结构**

```bash
ls src/data/unit-geometry/
grep -c "^export const" src/data/unit-geometry/concept-*.ts
```
Expected: 5 个 concept-*.ts 文件,每个有 1 个 export(`conceptXxx`)。

- [ ] **Step 3: 走查 unit-geometry/index.ts**

`cat src/data/unit-geometry/index.ts` — 5 个 import + 5 个 in concepts array,顺序: parallelogram → triangle → trapezoid → areaUnits → apply。

- [ ] **Step 4: 走查 widget 接入**

`grep -n "shapeMorph\|areaUnitGrid" src/widgets/Widget.tsx` — 应该看到 2 个 import + 2 个 case。

- [ ] **Step 5: 走查 App + UnitTabs**

`grep -n "UnitTabs\|selectedUnitId" src/App.tsx` — 应该看到 import + 多处使用。

- [ ] **Step 6: 对照 spec §8 的验收 6 条**

打开 `docs/superpowers/specs/2026-05-13-geometry-unit-design.md` §6 / §7,逐条确认:
1. ShapeMorph 3 个 mode 都能 ▶ ⟲ 切换 — 测试 6/6 通过 ✅
2. AreaUnitGrid 能放大缩回 — 测试 4/4 通过 ✅
3. UnitTabs 切换 — 测试通过 ✅
4. 5 个概念都有 ScenarioPage 五段式齐全 — 数据文件齐 ✅
5. 三大陷阱题都埋了(邻边/忘÷2/单位换算)— concept 1 q3、concept 2 q3、concept 4 q1/q7、concept 5 q4 ✅
6. `npm run test:ci` 全过、`npm run build` 干净 ✅

- [ ] **Step 7: 如果走查发现小问题,在此修;否则跳过此步**

```bash
git add -A && git commit -m "polish(geometry): walkthrough fixes"   # 仅在有修改时
```

- [ ] **Step 8: 检查 git 历史**

`git log --oneline | head -20` — 应该看到 14 个左右的 feat/feat 提交,工作区干净。

> 🏁 **几何单元完成。** 接下来按相同模板做下一个单元(简易方程二)。
