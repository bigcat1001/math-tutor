# 数学提前学交互工具（试水单元：正负数初步）实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 做出一个跑在浏览器里的 React 学习网站，把沪教版五年级上"正负数初步"单元拆成 5 个交互式概念页（情境导入 → 口语化讲解 → 能拖着玩的演示 → 自动批改的 6+2 练习 → 小老师复盘），进度/做题/复盘存浏览器 localStorage，部署到 GitHub Pages。

**Architecture:** Vite + React 18 + TypeScript 单页应用，**无后端**。课程内容是数据驱动的：`src/data/` 放纯数据（单元、概念、练习题），`src/components/` 和 `src/widgets/` 负责渲染——以后加新单元 = 加一份数据文件 + 偶尔加一两个交互小组件，不动主框架。概念之间用 `location.hash` 切换（不引路由库）。进度不放进 React state，而是放在 localStorage + 一个简单的发布订阅，写进度后通知 `App` 重渲染侧栏。

**Tech Stack:** Vite, React 18, TypeScript, Vitest + @testing-library/react（jsdom 环境），GitHub Actions → GitHub Pages。

**Repo layout:** 仓库根 = 当前目录 `/mnt/sda1/分析数据归档/08_数学课纲/`。现有的两份 .md（`上海四年级数学提前学_背景说明书.md`、`数学提前学交互工具_设计方案.md`）和本计划一起放进 `docs/`。Vite 项目文件（`package.json`、`src/`、`index.html` 等）直接在仓库根。

**两个里程碑：**
- **M1（任务 1–17）** = 项目骨架 + lib 层 + `MoneyLedger` 一个组件 + 概念 1（为什么要有负数）+ 全部页面外壳 + 部署。产出：一个能在 iPad Safari 打开、有一个完整交互概念的网站。**做完 M1 停下来给家长看**。
- **M2（任务 18–26）** = 其余 4 个交互组件（温度计、电梯楼层、数轴、综合情境卡）+ 概念 2–5 的内容数据。产出：整个"正负数初步"单元齐活。

**对内容数据的约定（贯穿全程）：**
- 概念 1（任务 8）在本计划里**完整写出**，作为后面所有概念的范本（口吻、本地化、"为什么"解析的写法）。
- 概念 2–5（任务 22–25）：本计划完整写出**情境文字 + 讲解块 + 演示介绍**（这是教学核心，需要被 review），练习题给**逐题规格**（题型、难度、考什么、题干草稿、答案、解析要点、是否"读题陷阱"）；执行者照概念 1 的风格 + 设计文档 `docs/数学提前学交互工具_设计方案.md` §0 §4 §4.1 的约束，把规格写成最终的 `Exercise` 对象。这不是占位符——规格里题目内容、答案、教学点都给全了。
- 所有讲解口吻：口语化（"我们先来看一个问题…""你发现没有…"），不要"定义→定理→例题"；举例上海本地化（地铁、便利店购物、水电费、楼层、上海四季气温）；难度校内中等偏下→中等，**不碰奥数**。

---

## File Structure

仓库根 = `/mnt/sda1/分析数据归档/08_数学课纲/`。下面路径都相对仓库根。

| 文件 | 职责 |
|------|------|
| `package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html`, `.gitignore` | Vite 项目脚手架；`vite.config.ts` 里 `base:'./'`（GitHub Pages 项目站点用相对路径）+ vitest 配置（jsdom、globals、setupFiles）。 |
| `.github/workflows/deploy.yml` | push 到 main 时跑测试 + build + 部署到 GitHub Pages。 |
| `src/test-setup.ts` | 测试启动文件：引入 `@testing-library/jest-dom`，每个测试前清空 localStorage。 |
| `src/main.tsx` | React 入口，渲染 `<App/>`。 |
| `src/styles.css` | 全站样式：大字号、大按钮（iPad 手指点）、配色变量、整体布局栅格、各组件类。一次写好，后续不每个组件单独加 CSS。 |
| `src/lib/types.ts` | 全部内容数据的 TypeScript 类型：`Course`/`Unit`/`Concept`/`ExplainBlock`/`WidgetSpec`/`Exercise`。无逻辑。 |
| `src/lib/checkAnswer.ts` | 判题逻辑：`normalizeNumberString`（统一负号变体、全角数字、去空格、去前导＋）、`checkFill`/`checkChoice`/`checkTrueFalse`。纯函数。 |
| `src/lib/progress.ts` | localStorage 读写：`loadProgress`（损坏数据兜底）、`saveProgress`、`markVisited`、`recordExercise`（attempts 累加，correct 一旦为 true 就锁定）、`saveReflection`、`getConceptProgress`、`conceptScore`；外加 `subscribeProgress`（发布订阅，写进度后通知 UI）。 |
| `src/widgets/MoneyLedger.tsx` | 收支记账本：一个余额数 + 若干 ＋X/－X 按钮 + 重置；余额为负加 `negative` 类（变红）。用于概念 1。 |
| `src/widgets/Thermometer.tsx` | 温度计（div + 高度百分比，不用 SVG）：拖动改示数，显示几个预设标记。用于概念 2。 |
| `src/widgets/ElevatorFloors.tsx` | 电梯楼层：一列楼层按钮（负=B层、0=大堂、正=N楼），点了电梯停过去并显示说明。用于概念 4。 |
| `src/widgets/NumberLine.tsx` | 数轴（SVG）：一个可拖动的点，吸附到刻度，显示当前值；可选 `target`（小挑战，落对了打✓）。导出纯函数 `pxToValue` 单独测试。用于概念 3。 |
| `src/widgets/ScenarioCards.tsx` | 综合情境卡：一叠卡片，每张让孩子选"正/负"+填数，确认后判对错并显示答案，逐张过。用于概念 5。 |
| `src/widgets/Widget.tsx` | 派发器：吃一个 `WidgetSpec`，按 `kind` 渲染对应组件；未知 kind 显示友好兜底文案。M1 只有 `moneyLedger` 一个 case，M2 每个组件任务补一个 case。 |
| `src/components/ScenarioSection.tsx` | 渲染概念的"情境导入"文字段（纯文本）。 |
| `src/components/ExplainSection.tsx` | 渲染 `ExplainBlock[]`：`p`（普通段）、`callout`（高亮框）、`table`（表格）。 |
| `src/components/DemoSection.tsx` | 渲染"核心交互演示"：一句介绍 + `<Widget spec={demo.widget}/>`。 |
| `src/components/ExerciseItem.tsx` | 单道练习题：按 `kind`（choice/fill/truefalse）渲染输入；提交后判对错、显示✓/✗ + "为什么" + 错了能再试；每次提交调 `recordExercise(conceptId, ex.id, correct)`。 |
| `src/components/ExerciseSection.tsx` | 把概念的 8 道题分成"基础"(level=base)和"提高"(level=plus)两组，各渲染若干 `<ExerciseItem/>`；顶部显示"已做对 X / Y（做对 ≥70% 就算过关啦）"。 |
| `src/components/ReflectionBox.tsx` | 小老师复盘：显示 `reflectPrompt` + 一个 `<textarea>`，内容初值取自进度，改动即存 `saveReflection`。 |
| `src/components/ConceptPage.tsx` | 组装一个概念的五段式（Scenario→Explain→Demo→Exercise→Reflection）+ 底部"← 上一个 / 下一个 →"；挂载时 `markVisited(concept.id)`。 |
| `src/components/Sidebar.tsx` | 左侧目录：列出本单元所有概念，学过的打✓，显示每个概念的做题进度（done/total），点击切换，高亮当前。 |
| `src/components/ProgressBar.tsx` | 顶部进度条："概念 N / M" + 一条进度条。 |
| `src/App.tsx` | 总装：顶部 `<ProgressBar/>` + 左 `<Sidebar/>` + 右 `<ConceptPage/>`；`selectedConceptId` 用 state，初值读 `location.hash`，变化时写回 hash，监听 `hashchange`；订阅 `subscribeProgress` 在进度变化时重渲染。 |
| `src/data/types`（无文件，类型在 `src/lib/types.ts`） | —— |
| `src/data/index.ts` | 导出 `course: Course`，里面装 `unitNegatives` 一个单元。 |
| `src/data/unit-negatives/index.ts` | 导出 `unitNegatives: Unit`，`concepts` 数组装各概念。M1 只有概念 1；M2 依次 push 概念 2–5。 |
| `src/data/unit-negatives/concept-1-why-negatives.ts` | 概念 1 内容数据（本计划任务 8 完整给出）。 |
| `src/data/unit-negatives/concept-2-read-write.ts` | 概念 2（任务 22）。 |
| `src/data/unit-negatives/concept-3-number-line.ts` | 概念 3（任务 23）。 |
| `src/data/unit-negatives/concept-4-compare.ts` | 概念 4（任务 24）。 |
| `src/data/unit-negatives/concept-5-apply.ts` | 概念 5（任务 25）。 |
| `docs/上海四年级数学提前学_背景说明书.md`、`docs/数学提前学交互工具_设计方案.md`、`docs/superpowers/plans/2026-05-13-math-tutor-pilot.md` | 文档（任务 1 把现有两份 .md 移进 `docs/`；本计划已在 `docs/superpowers/plans/`）。 |

测试文件与被测文件同目录、`*.test.ts(x)` 命名（Vitest 默认就扫这种）。

---

# 里程碑 M1：框架 + 概念 1 + 部署（任务 1–17）

---

## Task 1: 脚手架 — Vite + React + TS + Vitest，初始化 git

**Files:**
- Create: 整个 Vite 项目骨架（`package.json`、`index.html`、`vite.config.ts`、`tsconfig*.json`、`src/main.tsx`、`src/App.tsx`（先用模板自带的占位）等）
- Create: `src/test-setup.ts`
- Modify: `vite.config.ts`（加 `base` 和 `test` 配置）、`package.json`（加测试脚本）、`tsconfig.app.json`（加 vitest 类型）
- Move: `上海四年级数学提前学_背景说明书.md` → `docs/`，`数学提前学交互工具_设计方案.md` → `docs/`

- [ ] **Step 1: 在仓库根脚手架 Vite 项目（避开非空目录的交互提示）**

```bash
cd "/mnt/sda1/分析数据归档/08_数学课纲"
npm create vite@latest .vite-tmp -- --template react-ts
cp -r .vite-tmp/. .
rm -rf .vite-tmp
mkdir -p docs/superpowers/plans docs/superpowers/specs
mv 上海四年级数学提前学_背景说明书.md docs/ 2>/dev/null || true
mv 数学提前学交互工具_设计方案.md docs/ 2>/dev/null || true
npm install
```

- [ ] **Step 2: 装测试依赖**

```bash
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

- [ ] **Step 3: 写 `src/test-setup.ts`**

```ts
import '@testing-library/jest-dom';
import { afterEach, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  cleanup();
});
```

- [ ] **Step 4: 改 `vite.config.ts`** —— 顶部加 vitest 配置引用，加 `base: './'` 和 `test` 块。最终内容：

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test-setup.ts',
  },
});
```

- [ ] **Step 5: 改 `tsconfig.app.json`** —— 在 `compilerOptions` 里加 `"types": ["vitest/globals", "@testing-library/jest-dom"]`（如果已有 `types` 字段就并进去）。

- [ ] **Step 6: 改 `package.json` 的 `scripts`** —— 加这两行（保留原有的 `dev`/`build`/`preview`/`lint`）：

```json
"test": "vitest",
"test:ci": "vitest run"
```

- [ ] **Step 7: 写一个冒烟测试确认测试管道通** —— 新建 `src/smoke.test.ts`：

```ts
test('测试管道能跑', () => {
  expect(1 + 1).toBe(2);
});
test('jsdom 提供 localStorage', () => {
  localStorage.setItem('k', 'v');
  expect(localStorage.getItem('k')).toBe('v');
});
```

- [ ] **Step 8: 跑测试，确认通过**

Run: `npm run test:ci`
Expected: PASS，2 个测试通过。

- [ ] **Step 9: 跑 build，确认能编译**

Run: `npm run build`
Expected: 成功，生成 `dist/`。

- [ ] **Step 10: 初始化 git 并提交**

```bash
cd "/mnt/sda1/分析数据归档/08_数学课纲"
git init
git add -A
git commit -m "chore: scaffold Vite + React + TS + Vitest project"
```

（`.gitignore` 由 Vite 模板提供，已忽略 `node_modules/`、`dist/`。）

---

## Task 2: 全站样式 `src/styles.css`

非 TDD 任务（纯样式）。目标：大字号、大按钮、清爽配色、整体三栏布局（顶栏 + 左侧目录 + 右侧内容），iPad 上手指点得舒服。

**Files:**
- Create: `src/styles.css`
- Modify: `src/main.tsx`（引入 `styles.css`，去掉模板自带的 `index.css` 引入）
- Delete: `src/index.css`、`src/App.css`（模板自带的，不用了）

- [ ] **Step 1: 写 `src/styles.css`**

```css
:root {
  --bg: #fbfaf6;
  --ink: #2b2b2b;
  --muted: #6b6b6b;
  --accent: #2f7d4f;        /* 正数·正确·绿 */
  --accent-soft: #e3f1e8;
  --warn: #c0392b;          /* 负数·错误·红 */
  --warn-soft: #fbe6e3;
  --line: #e2e0d8;
  --card: #ffffff;
  --radius: 14px;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: -apple-system, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  font-size: 19px;
  line-height: 1.7;
  color: var(--ink);
  background: var(--bg);
}
button {
  font: inherit;
  cursor: pointer;
  border: 1px solid var(--line);
  background: var(--card);
  border-radius: 10px;
  padding: 10px 16px;
  min-height: 44px;          /* 触摸友好 */
}
button:active { transform: translateY(1px); }
input[type="text"], input[type="number"], textarea {
  font: inherit;
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 8px 12px;
}

/* 整体布局 */
.app { display: flex; flex-direction: column; min-height: 100vh; }
.topbar { padding: 12px 20px; border-bottom: 1px solid var(--line); background: var(--card); }
.app-body { display: flex; flex: 1; align-items: flex-start; }
.sidebar { width: 240px; flex-shrink: 0; padding: 16px; border-right: 1px solid var(--line); position: sticky; top: 0; }
.content { flex: 1; max-width: 760px; padding: 24px 28px 80px; margin: 0 auto; }
@media (max-width: 720px) {
  .app-body { flex-direction: column; }
  .sidebar { width: 100%; position: static; border-right: none; border-bottom: 1px solid var(--line); }
}

/* 顶部进度条 */
.progress-bar-wrap { display: flex; align-items: center; gap: 12px; }
.progress-bar-track { flex: 1; height: 10px; background: var(--line); border-radius: 6px; overflow: hidden; }
.progress-bar-fill { height: 100%; background: var(--accent); }

/* 侧栏 */
.sidebar h2 { font-size: 16px; color: var(--muted); margin: 0 0 8px; }
.sidebar ul { list-style: none; padding: 0; margin: 0; }
.sidebar li button {
  display: flex; width: 100%; text-align: left; align-items: center; gap: 8px;
  border: none; background: none; padding: 10px 8px; border-radius: 8px;
}
.sidebar li button:hover { background: var(--accent-soft); }
.sidebar li.current button { background: var(--accent-soft); font-weight: 600; }
.sidebar .check { color: var(--accent); }
.sidebar .score { margin-left: auto; font-size: 14px; color: var(--muted); }

/* 概念页各段 */
.concept-title { font-size: 28px; margin: 0 0 4px; }
.concept-goal { color: var(--muted); margin: 0 0 24px; }
.section { margin: 28px 0; }
.section h3 { font-size: 20px; border-left: 4px solid var(--accent); padding-left: 10px; }
.scenario { background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); padding: 18px 20px; }
.callout { background: var(--accent-soft); border-radius: var(--radius); padding: 14px 18px; margin: 14px 0; }
.explain table { border-collapse: collapse; width: 100%; margin: 12px 0; }
.explain th, .explain td { border: 1px solid var(--line); padding: 8px 12px; text-align: left; }
.explain th { background: var(--accent-soft); }

/* 练习 */
.exercise { background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); padding: 16px 18px; margin: 14px 0; }
.exercise .stem { font-weight: 600; }
.exercise .options { display: flex; flex-direction: column; gap: 8px; margin: 10px 0; }
.exercise .options button { text-align: left; }
.exercise .options button.chosen { border-color: var(--accent); background: var(--accent-soft); }
.exercise .feedback { margin-top: 10px; padding: 10px 14px; border-radius: 10px; }
.exercise .feedback.right { background: var(--accent-soft); color: var(--accent); }
.exercise .feedback.wrong { background: var(--warn-soft); color: var(--warn); }
.exercise .why { color: var(--ink); margin-top: 6px; white-space: pre-line; }
.exercise-group h4 { color: var(--muted); margin-top: 24px; }
.exercise-score { color: var(--muted); }

/* 小老师 */
.reflection textarea { width: 100%; min-height: 90px; }

/* 概念页导航 */
.concept-nav { display: flex; justify-content: space-between; margin-top: 32px; }

/* 通用 widget 容器 */
.widget { background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); padding: 18px; margin: 12px 0; }
.widget-error { color: var(--muted); font-style: italic; }

/* MoneyLedger */
.money-ledger .balance { font-size: 32px; font-weight: 700; color: var(--accent); }
.money-ledger .balance.negative { color: var(--warn); }
.money-ledger .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
.money-ledger .actions .reset { margin-left: auto; }

/* Thermometer */
.thermometer { display: flex; gap: 24px; align-items: stretch; }
.thermometer .tube { position: relative; width: 46px; background: #eee; border-radius: 23px; border: 2px solid var(--line); cursor: ns-resize; touch-action: none; }
.thermometer .mercury { position: absolute; left: 0; right: 0; bottom: 0; background: var(--warn); border-radius: 0 0 21px 21px; }
.thermometer .scale { display: flex; flex-direction: column; justify-content: space-between; font-size: 14px; color: var(--muted); }
.thermometer .readout { font-size: 24px; font-weight: 700; align-self: center; }
.thermometer .markers { display: flex; flex-direction: column; gap: 8px; font-size: 14px; }
.thermometer .markers li { list-style: none; }

/* ElevatorFloors */
.elevator { display: flex; gap: 20px; }
.elevator .shaft { display: flex; flex-direction: column; gap: 4px; }
.elevator .floor-btn { width: 90px; }
.elevator .floor-btn.here { border-color: var(--accent); background: var(--accent-soft); font-weight: 700; }
.elevator .floor-btn.underground { color: var(--warn); }
.elevator .readout { align-self: center; font-size: 18px; }

/* NumberLine */
.number-line { text-align: center; touch-action: none; }
.number-line svg { max-width: 100%; height: auto; }
.number-line .nl-point { fill: var(--accent); cursor: grab; }
.number-line .nl-point:active { cursor: grabbing; }
.number-line .readout { font-size: 22px; font-weight: 700; margin-top: 8px; }
.number-line .target-hit { color: var(--accent); }
.number-line .target-miss { color: var(--muted); }

/* ScenarioCards */
.scenario-cards .card { font-size: 20px; }
.scenario-cards .controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin: 14px 0; }
.scenario-cards .controls button.chosen { border-color: var(--accent); background: var(--accent-soft); }
.scenario-cards .progress-dots { color: var(--muted); }
```

- [ ] **Step 2: 改 `src/main.tsx`** —— 把模板里的 `import './index.css'` 改成 `import './styles.css'`。

- [ ] **Step 3: 删掉模板自带的 `src/index.css` 和 `src/App.css`**

```bash
rm -f src/index.css src/App.css
```

（`src/App.tsx` 里如果有 `import './App.css'`，下个任务会重写 `App.tsx`，可暂时保留或先删掉这行让它能编译。）

- [ ] **Step 4: 跑 dev server 肉眼确认页面有基础样式**

Run: `npm run dev`，浏览器打开显示的地址。
Expected: 页面背景是米白色、字体是系统中文字体、没报错。看完 Ctrl-C 停掉。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add global stylesheet and layout skeleton"
```

---

## Task 3: 内容数据类型 `src/lib/types.ts`

**Files:**
- Create: `src/lib/types.ts`

- [ ] **Step 1: 写 `src/lib/types.ts`**

```ts
// 一个讲解块：普通段落 / 高亮提醒框 / 表格
export type ExplainBlock =
  | { type: 'p'; text: string }
  | { type: 'callout'; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] };

// 交互演示组件的配置（判别联合，kind 决定用哪个组件）
export type WidgetSpec =
  | { kind: 'moneyLedger'; start: number; actions: { label: string; delta: number }[] }
  | { kind: 'thermometer'; min: number; max: number; start: number; markers?: ReadonlyArray<{ readonly value: number; readonly label: string }> }
  | { kind: 'elevatorFloors'; minFloor: number; maxFloor: number; start: number }
  | { kind: 'numberLine'; min: number; max: number; step: number; target?: number }
  | { kind: 'scenarioCards'; cards: { prompt: string; sign: '+' | '-'; value: number; unit: string }[] };

// 一道练习题
export type ExerciseBase = {
  id: string;
  level: 'base' | 'plus';   // 基础题 / 提高题
  stem: string;             // 题干
  explain: string;          // "为什么"（答完显示，可多行，用 \n 分行）
};
export type Exercise = ExerciseBase & (
  | { kind: 'choice'; options: string[]; answerIndex: number }
  | { kind: 'fill'; answer: string }            // 文本输入，判题时做等价归一化
  | { kind: 'truefalse'; answer: boolean }
);

// 一个概念（≈ 一节课）
export type Concept = {
  id: string;
  title: string;
  goal: string;                          // "学完要会"，一句话
  scenario: { text: string };            // 情境导入（纯文字）
  explain: ExplainBlock[];               // 讲解
  demo: { intro: string; widget: WidgetSpec };  // 核心交互演示
  exercises: Exercise[];                  // 6 基础 + 2 提高
  reflectPrompt: string;                  // 小老师复盘的提示语
};

export type Unit = {
  id: string;
  title: string;
  intro: string;
  concepts: Concept[];
};

export type Course = {
  id: string;
  title: string;
  units: Unit[];
};
```

- [ ] **Step 2: 确认类型能编译**

Run: `npx tsc -b`
Expected: 无错误。

- [ ] **Step 3: 提交**

```bash
git add -A && git commit -m "feat: add content data types"
```

---

## Task 4: 判题逻辑 `src/lib/checkAnswer.ts`

**Files:**
- Create: `src/lib/checkAnswer.test.ts`
- Create: `src/lib/checkAnswer.ts`

- [ ] **Step 1: 写失败测试 `src/lib/checkAnswer.test.ts`**

```ts
import { normalizeNumberString, checkFill, checkChoice, checkTrueFalse } from './checkAnswer';

test('normalizeNumberString 统一各种负号写法', () => {
  expect(normalizeNumberString('-3')).toBe('-3');      // ASCII 连字符
  expect(normalizeNumberString('−3')).toBe('-3');      // U+2212 减号
  expect(normalizeNumberString('－3')).toBe('-3');      // U+FF0D 全角连字符
  expect(normalizeNumberString('–3')).toBe('-3');      // U+2013 短破折号
});
test('normalizeNumberString 去空格、去前导＋、转全角数字', () => {
  expect(normalizeNumberString('  + 8 ')).toBe('8');
  expect(normalizeNumberString('+8')).toBe('8');
  expect(normalizeNumberString('８')).toBe('8');       // 全角数字
  expect(normalizeNumberString('－１５５')).toBe('-155');
});
test('checkFill 对等价写法判对', () => {
  expect(checkFill('+8', '8')).toBe(true);
  expect(checkFill('8', '+8')).toBe(true);
  expect(checkFill('−155', '-155')).toBe(true);
  expect(checkFill(' -45 ', '-45')).toBe(true);
});
test('checkFill 对不等的判错', () => {
  expect(checkFill('8', '-8')).toBe(false);
  expect(checkFill('15', '155')).toBe(false);
  expect(checkFill('', '0')).toBe(false);
});
test('checkChoice / checkTrueFalse', () => {
  expect(checkChoice(2, 2)).toBe(true);
  expect(checkChoice(1, 2)).toBe(false);
  expect(checkTrueFalse(true, true)).toBe(true);
  expect(checkTrueFalse(false, true)).toBe(false);
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/lib/checkAnswer.test.ts`
Expected: FAIL（`checkAnswer` 模块还不存在）。

- [ ] **Step 3: 写实现 `src/lib/checkAnswer.ts`**

```ts
const MINUS_VARIANTS = /[−－–—]/g; // − ， － ， – ， —  → -
const FULLWIDTH_DIGITS = /[０-９]/g;          // ０-９

export function normalizeNumberString(s: string): string {
  let t = (s ?? '').trim();
  t = t.replace(MINUS_VARIANTS, '-');
  t = t.replace(FULLWIDTH_DIGITS, (c) => String(c.charCodeAt(0) - 0xff10));
  t = t.replace(/\s+/g, '');
  t = t.replace(/^\+/, '');   // 去掉一个前导加号（+8 == 8）
  return t;
}

export function checkFill(userAnswer: string, correctAnswer: string): boolean {
  const u = normalizeNumberString(userAnswer);
  if (u === '') return false;
  return u === normalizeNumberString(correctAnswer);
}

export function checkChoice(userIndex: number, answerIndex: number): boolean {
  return userIndex === answerIndex;
}

export function checkTrueFalse(userValue: boolean, answer: boolean): boolean {
  return userValue === answer;
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/lib/checkAnswer.test.ts`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add answer-checking with number-string normalization"
```

---

## Task 5: 进度存储 `src/lib/progress.ts`

**Files:**
- Create: `src/lib/progress.test.ts`
- Create: `src/lib/progress.ts`

- [ ] **Step 1: 写失败测试 `src/lib/progress.test.ts`**

```ts
import {
  loadProgress, getConceptProgress, markVisited, recordExercise,
  saveReflection, conceptScore, subscribeProgress,
} from './progress';

test('全新状态：没学过的概念返回默认进度', () => {
  const cp = getConceptProgress('why-negatives');
  expect(cp.visited).toBe(false);
  expect(cp.exercises).toEqual({});
  expect(cp.reflection).toBe('');
});

test('markVisited 标记已访问', () => {
  markVisited('why-negatives');
  expect(getConceptProgress('why-negatives').visited).toBe(true);
});

test('recordExercise：attempts 累加，correct 一旦为 true 就锁定', () => {
  recordExercise('c1', 'q1', false);
  expect(getConceptProgress('c1').exercises['q1']).toEqual({ attempts: 1, correct: false });
  recordExercise('c1', 'q1', true);
  expect(getConceptProgress('c1').exercises['q1']).toEqual({ attempts: 2, correct: true });
  recordExercise('c1', 'q1', false); // 再做错也不会把 correct 改回 false
  expect(getConceptProgress('c1').exercises['q1']).toEqual({ attempts: 3, correct: true });
});

test('saveReflection 存复盘文字', () => {
  saveReflection('c1', '负号表示相反方向');
  expect(getConceptProgress('c1').reflection).toBe('负号表示相反方向');
});

test('conceptScore 统计做对的题数', () => {
  recordExercise('c2', 'a', true);
  recordExercise('c2', 'b', true);
  recordExercise('c2', 'c', false);
  expect(conceptScore('c2', 8)).toEqual({ correct: 2, total: 8 });
});

test('localStorage 损坏时回退到空进度，不抛错', () => {
  localStorage.setItem('math-tutor-progress-v1', '{ 这不是合法 JSON');
  const p = loadProgress();
  expect(p).toEqual({ version: 1, concepts: {} });
});

test('版本号不匹配时也回退到空进度', () => {
  localStorage.setItem('math-tutor-progress-v1', JSON.stringify({ version: 99, concepts: { x: {} } }));
  expect(loadProgress()).toEqual({ version: 1, concepts: {} });
});

test('subscribeProgress：写进度后通知订阅者，退订后不再通知', () => {
  let calls = 0;
  const unsub = subscribeProgress(() => { calls++; });
  markVisited('c3');
  expect(calls).toBe(1);
  recordExercise('c3', 'q', true);
  expect(calls).toBe(2);
  unsub();
  saveReflection('c3', 'x');
  expect(calls).toBe(2);
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/lib/progress.test.ts`
Expected: FAIL（`progress` 模块还不存在）。

- [ ] **Step 3: 写实现 `src/lib/progress.ts`**

```ts
const KEY = 'math-tutor-progress-v1';

export type ExerciseResult = { attempts: number; correct: boolean };
export type ConceptProgress = {
  visited: boolean;
  exercises: Record<string, ExerciseResult>;
  reflection: string;
  updatedAt: number;
};
export type Progress = { version: 1; concepts: Record<string, ConceptProgress> };

const listeners = new Set<() => void>();
function notify() { listeners.forEach((cb) => cb()); }
export function subscribeProgress(cb: () => void): () => void {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { version: 1, concepts: {} };
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || typeof parsed.concepts !== 'object') {
      return { version: 1, concepts: {} };
    }
    return parsed as Progress;
  } catch {
    return { version: 1, concepts: {} };
  }
}

export function saveProgress(p: Progress): void {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* 隐私模式等：忽略 */ }
  notify();
}

function defaultConcept(): ConceptProgress {
  return { visited: false, exercises: {}, reflection: '', updatedAt: 0 };
}

export function getConceptProgress(conceptId: string): ConceptProgress {
  const p = loadProgress();
  return p.concepts[conceptId] ?? defaultConcept();
}

function mutateConcept(conceptId: string, fn: (cp: ConceptProgress) => void): void {
  const p = loadProgress();
  const cp = p.concepts[conceptId] ?? defaultConcept();
  fn(cp);
  cp.updatedAt = Date.now();
  p.concepts[conceptId] = cp;
  saveProgress(p);
}

export function markVisited(conceptId: string): void {
  mutateConcept(conceptId, (cp) => { cp.visited = true; });
}

export function recordExercise(conceptId: string, exerciseId: string, correct: boolean): void {
  mutateConcept(conceptId, (cp) => {
    const prev = cp.exercises[exerciseId] ?? { attempts: 0, correct: false };
    cp.exercises[exerciseId] = { attempts: prev.attempts + 1, correct: prev.correct || correct };
  });
}

export function saveReflection(conceptId: string, text: string): void {
  mutateConcept(conceptId, (cp) => { cp.reflection = text; });
}

export function conceptScore(conceptId: string, total: number): { correct: number; total: number } {
  const cp = getConceptProgress(conceptId);
  const correct = Object.values(cp.exercises).filter((e) => e.correct).length;
  return { correct, total };
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/lib/progress.test.ts`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add localStorage progress store with subscriptions"
```

---

## Task 6: 交互组件 `MoneyLedger`（收支记账本）

**Files:**
- Create: `src/widgets/MoneyLedger.test.tsx`
- Create: `src/widgets/MoneyLedger.tsx`

- [ ] **Step 1: 写失败测试 `src/widgets/MoneyLedger.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MoneyLedger } from './MoneyLedger';

const props = { start: 20, actions: [
  { label: '＋50 妈妈给的零花钱', delta: 50 },
  { label: '－80 买文具', delta: -80 },
] };

test('显示初始余额', () => {
  render(<MoneyLedger {...props} />);
  expect(screen.getByTestId('balance')).toHaveTextContent('20');
});

test('点击动作按钮，余额累加', async () => {
  render(<MoneyLedger {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '＋50 妈妈给的零花钱' }));
  expect(screen.getByTestId('balance')).toHaveTextContent('70');
});

test('余额变负时加 negative 类', async () => {
  render(<MoneyLedger {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '－80 买文具' }));
  expect(screen.getByTestId('balance')).toHaveTextContent('-60');
  expect(screen.getByTestId('balance')).toHaveClass('negative');
});

test('重置按钮把余额还原', async () => {
  render(<MoneyLedger {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '－80 买文具' }));
  await userEvent.click(screen.getByRole('button', { name: '重置' }));
  expect(screen.getByTestId('balance')).toHaveTextContent('20');
  expect(screen.getByTestId('balance')).not.toHaveClass('negative');
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/widgets/MoneyLedger.test.tsx`
Expected: FAIL（`MoneyLedger` 不存在）。

- [ ] **Step 3: 写实现 `src/widgets/MoneyLedger.tsx`**

```tsx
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
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/widgets/MoneyLedger.test.tsx`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add MoneyLedger widget"
```

---

## Task 7: 组件派发器 `Widget`

**Files:**
- Create: `src/widgets/Widget.test.tsx`
- Create: `src/widgets/Widget.tsx`

- [ ] **Step 1: 写失败测试 `src/widgets/Widget.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import { Widget } from './Widget';
import type { WidgetSpec } from '../lib/types';

test('渲染 moneyLedger', () => {
  const spec: WidgetSpec = { kind: 'moneyLedger', start: 5, actions: [{ label: '＋10 红包', delta: 10 }] };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('balance')).toHaveTextContent('5');
});

test('未知 kind 显示兜底文案不崩溃', () => {
  // @ts-expect-error 故意传一个还没实现的 kind
  render(<Widget spec={{ kind: 'notYet' }} />);
  expect(screen.getByText('（这个互动暂时还没做好）')).toBeInTheDocument();
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/widgets/Widget.test.tsx`
Expected: FAIL（`Widget` 不存在）。

- [ ] **Step 3: 写实现 `src/widgets/Widget.tsx`**

```tsx
import type { WidgetSpec } from '../lib/types';
import { MoneyLedger } from './MoneyLedger';
// M2 会在这里继续 import Thermometer / ElevatorFloors / NumberLine / ScenarioCards

export function Widget({ spec }: { spec: WidgetSpec }) {
  switch (spec.kind) {
    case 'moneyLedger':
      return <MoneyLedger {...spec} />;
    default:
      return <div className="widget widget-error">（这个互动暂时还没做好）</div>;
  }
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/widgets/Widget.test.tsx`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add Widget dispatcher (moneyLedger only)"
```

---

## Task 8: 概念 1 的内容数据 + 课程数据骨架

**Files:**
- Create: `src/data/unit-negatives/concept-1-why-negatives.ts`
- Create: `src/data/unit-negatives/index.ts`
- Create: `src/data/index.ts`

- [ ] **Step 1: 写 `src/data/unit-negatives/concept-1-why-negatives.ts`** —— 完整内容如下（这就是后面所有概念的范本）：

```ts
import type { Concept } from '../../lib/types';

export const conceptWhyNegatives: Concept = {
  id: 'why-negatives',
  title: '为什么要有负数',
  goal: '知道像"收入和支出""上升和下降"这种意思正好相反的量，光用以前学过的数说不清楚——所以要请"负数"来帮忙。',
  scenario: {
    text:
      '先看一件小事。你原来有 20 块零花钱。星期一妈妈给了你 50 块，星期三你花了 80 块买了一套文具盒和笔。现在你的"账"该怎么记？\n' +
      '更麻烦的是：要是哪天你"先欠着、回头再还"，账本上光写一个数字 80，根本看不出来这 80 是"进来的"还是"出去的"。今天我们就来认识一种新的数，专门用来记这种"一对相反的事"。',
  },
  explain: [
    { type: 'p', text: '生活里有很多"成对出现、意思正好相反"的量。比如：往银行存钱 ↔ 取钱；电梯上升 ↔ 下降；今天比昨天暖 ↔ 比昨天冷；地铁卡充值 ↔ 刷卡扣钱。它们都是"同一件事的两个相反方向"。' },
    { type: 'table', headers: ['这是什么', '一个方向', '相反的方向'], rows: [
      ['钱', '收入（进）', '支出（出）'],
      ['楼层', '地面以上', '地面以下'],
      ['气温', '零上', '零下'],
      ['运动', '上升', '下降'],
    ] },
    { type: 'callout', text: '你发现没有？这些量都有一个"中间点"——钱不进也不出（没变）、不冷也不热（0℃）、就站在地面（不上也不下）。从这个中间点往一个方向，我们用以前学的数，叫"正数"，前面可以加个"＋"号（这个 ＋ 号通常省掉不写）；往相反方向，就用一种新的数，叫"负数"，前面要加个"－"号——这个 － 号可不能省！' },
    { type: 'p', text: '这样一来，账本上写"＋50"就是"进了 50 块"，写"－80"就是"出去了 80 块"，一眼就看明白。下面这个小记账本，你点点看，余额会怎么跟着变。' },
  ],
  demo: {
    intro: '点下面的按钮，看看"现在你有多少钱"这个数怎么跟着变。特别注意：什么时候它会变成带"－"号的数？那代表什么意思？',
    widget: {
      kind: 'moneyLedger',
      start: 20,
      actions: [
        { label: '＋50 妈妈给的零花钱', delta: 50 },
        { label: '＋10 帮忙做家务的奖励', delta: 10 },
        { label: '－30 买文具', delta: -30 },
        { label: '－80 买一套文具盒和笔', delta: -80 },
      ],
    },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'choice',
      stem: '下面哪一对量是"意思正好相反"的？',
      options: ['长和宽', '收入和支出', '苹果和香蕉', '红色和蓝色'],
      answerIndex: 1,
      explain: '收入是"钱变多"，支出是"钱变少"，正好相反，能用正数和负数配成一对。\n长和宽都是在"量长度"，不是相反的；颜色、水果就更不是相反的量了。' },
    { id: 'q2', level: 'base', kind: 'fill',
      stem: '用一个带 ＋ 或 － 的数表示："往银行存入 80 元"，记作 ＿＿ 元。',
      answer: '+80',
      explain: '存入是"钱进来"，是正的方向，写成 ＋80。正数前面的 ＋ 号可以省掉，所以你写 80 也算对。' },
    { id: 'q3', level: 'base', kind: 'fill',
      stem: '"从银行取出 45 元"，记作 ＿＿ 元。',
      answer: '-45',
      explain: '取出和存入正好相反，所以要写成 －45。注意：这个 － 号一定不能省，不然就看不出是"取出"了。' },
    { id: 'q4', level: 'base', kind: 'truefalse',
      stem: '"电梯下降 3 层"和"电梯上升 3 层"是一对意思相反的量。',
      answer: true,
      explain: '上升和下降，方向正好相反，是一对相反的量——一个用正数记，另一个就用负数记。' },
    { id: 'q5', level: 'base', kind: 'choice',
      stem: '如果"零上 5℃"记作 ＋5℃，那"零下 5℃"应该记作？',
      options: ['5℃', '＋5℃', '－5℃', '55℃'],
      answerIndex: 2,
      explain: '零下和零上是相反方向。零上是正的，零下就要用负数，写成 －5℃。' },
    { id: 'q6', level: 'base', kind: 'choice',
      stem: '小明的零花钱本上有这样四笔记录：＋20、－15、＋8、－30。哪几笔是"花出去的钱"？',
      options: ['＋20 和 ＋8', '－15 和 －30', '四笔全是', '一笔都不是'],
      answerIndex: 1,
      explain: '带 － 号的是"出去的钱"（花钱），带 ＋ 号的是"进来的钱"。所以 －15 和 －30 是花掉的。' },
    { id: 'q7', level: 'plus', kind: 'fill',
      stem: '妈妈说："这个月水电费比上个月**多花**了 20 元。"如果"比上个月多花"算正方向，那这句话记作 ＿＿ 元。',
      answer: '+20',
      explain: '"多花"就是往"花得更多"的方向走，记作 ＋20。\n读题的时候要盯住"多"这个字——别一看到"水电费"就觉得是省钱了。' },
    { id: 'q8', level: 'plus', kind: 'choice',
      stem: '接上一题：如果妈妈说的是"这个月水电费比上个月**少花**了 20 元"，应该记作？',
      options: ['＋20 元', '－20 元', '0 元', '20 元'],
      answerIndex: 1,
      explain: '"少花"和"多花"是相反方向，所以记作 －20 元。\n同样一句话，把"多"换成"少"，就一个字的差别，正负号就反过来了——所以读题要一个字一个字地看。' },
  ],
  reflectPrompt: '今天最重要的一点是什么？用你自己的话说说：为什么有些数前面要加一个"－"号？什么样的两个量，会一个用正数、一个用负数？',
};
```

- [ ] **Step 2: 写 `src/data/unit-negatives/index.ts`**

```ts
import type { Unit } from '../../lib/types';
import { conceptWhyNegatives } from './concept-1-why-negatives';
// M2 会在这里继续 import 概念 2–5，并 push 进 concepts 数组

export const unitNegatives: Unit = {
  id: 'negatives',
  title: '正负数初步',
  intro: '生活里有很多"一对相反的事"——存钱和取钱、上楼和下楼、零上和零下。这个单元我们学一种新的数：负数，专门用来记这些相反的量；还会用一条"数轴"把所有的数排好队，看清谁大谁小。',
  concepts: [
    conceptWhyNegatives,
    // 概念 2–5（M2 加）
  ],
};
```

- [ ] **Step 3: 写 `src/data/index.ts`**

```ts
import type { Course } from '../lib/types';
import { unitNegatives } from './unit-negatives';

export const course: Course = {
  id: 'huijiao-grade5-term1',
  title: '数学提前学 · 沪教版五年级上',
  units: [unitNegatives],
};

// 试水阶段只做一个单元，所以下面这俩取数组第一个就行
export const pilotUnit = course.units[0];
export const conceptsInPilot = pilotUnit.concepts;
```

- [ ] **Step 4: 确认能编译**

Run: `npx tsc -b`
Expected: 无错误。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add concept 1 (why negatives) data and course skeleton"
```

---

## Task 9: 单题组件 `ExerciseItem`

**Files:**
- Create: `src/components/ExerciseItem.test.tsx`
- Create: `src/components/ExerciseItem.tsx`

- [ ] **Step 1: 写失败测试 `src/components/ExerciseItem.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExerciseItem } from './ExerciseItem';
import { getConceptProgress } from '../lib/progress';
import type { Exercise } from '../lib/types';

const choiceEx: Exercise = {
  id: 'q1', level: 'base', kind: 'choice',
  stem: '哪个是相反的量？', options: ['长和宽', '收入和支出'], answerIndex: 1,
  explain: '收入和支出正好相反。',
};
const fillEx: Exercise = {
  id: 'q2', level: 'base', kind: 'fill', stem: '取出 45 元记作？', answer: '-45',
  explain: '取出是负方向。',
};
const tfEx: Exercise = {
  id: 'q3', level: 'base', kind: 'truefalse', stem: '上升和下降相反。', answer: true,
  explain: '方向相反。',
};

test('选择题：选对显示"答对了"和解析', async () => {
  render(<ExerciseItem conceptId="c" exercise={choiceEx} />);
  await userEvent.click(screen.getByRole('button', { name: '收入和支出' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(screen.getByText(/答对了/)).toBeInTheDocument();
  expect(screen.getByText('收入和支出正好相反。')).toBeInTheDocument();
});

test('选择题：选错显示"再想想"，可以再做一遍', async () => {
  render(<ExerciseItem conceptId="c" exercise={choiceEx} />);
  await userEvent.click(screen.getByRole('button', { name: '长和宽' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(screen.getByText(/再想想/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: '再做一遍' }));
  expect(screen.getByRole('button', { name: '提交' })).toBeInTheDocument();
});

test('填空题：等价写法判对（输入 −45 也算对）', async () => {
  render(<ExerciseItem conceptId="c" exercise={fillEx} />);
  await userEvent.type(screen.getByRole('textbox'), '−45');
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(screen.getByText(/答对了/)).toBeInTheDocument();
});

test('判断题：点"对"判对', async () => {
  render(<ExerciseItem conceptId="c" exercise={tfEx} />);
  await userEvent.click(screen.getByRole('button', { name: '对' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(screen.getByText(/答对了/)).toBeInTheDocument();
});

test('提交时写进度（attempts 累加，correct 锁定）', async () => {
  render(<ExerciseItem conceptId="cX" exercise={choiceEx} />);
  await userEvent.click(screen.getByRole('button', { name: '长和宽' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  await userEvent.click(screen.getByRole('button', { name: '再做一遍' }));
  await userEvent.click(screen.getByRole('button', { name: '收入和支出' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(getConceptProgress('cX').exercises['q1']).toEqual({ attempts: 2, correct: true });
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/components/ExerciseItem.test.tsx`
Expected: FAIL（`ExerciseItem` 不存在）。

- [ ] **Step 3: 写实现 `src/components/ExerciseItem.tsx`**

```tsx
import { useState } from 'react';
import type { Exercise } from '../lib/types';
import { checkChoice, checkFill, checkTrueFalse } from '../lib/checkAnswer';
import { recordExercise } from '../lib/progress';

type Phase = 'answering' | 'done';

export function ExerciseItem({ conceptId, exercise }: { conceptId: string; exercise: Exercise }) {
  const [phase, setPhase] = useState<Phase>('answering');
  const [correct, setCorrect] = useState(false);
  // 当前作答状态
  const [choiceIdx, setChoiceIdx] = useState<number | null>(null);
  const [fillText, setFillText] = useState('');
  const [tfValue, setTfValue] = useState<boolean | null>(null);

  function canSubmit(): boolean {
    if (exercise.kind === 'choice') return choiceIdx !== null;
    if (exercise.kind === 'fill') return fillText.trim() !== '';
    return tfValue !== null;
  }

  function submit() {
    let ok = false;
    if (exercise.kind === 'choice') ok = checkChoice(choiceIdx!, exercise.answerIndex);
    else if (exercise.kind === 'fill') ok = checkFill(fillText, exercise.answer);
    else ok = checkTrueFalse(tfValue!, exercise.answer);
    setCorrect(ok);
    setPhase('done');
    recordExercise(conceptId, exercise.id, ok);
  }

  function retry() {
    setPhase('answering');
    setChoiceIdx(null);
    setFillText('');
    setTfValue(null);
  }

  return (
    <div className="exercise">
      <div className="stem">{exercise.stem}</div>

      {exercise.kind === 'choice' && (
        <div className="options">
          {exercise.options.map((opt, i) => (
            <button
              key={i}
              className={choiceIdx === i ? 'chosen' : ''}
              disabled={phase === 'done'}
              onClick={() => setChoiceIdx(i)}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {exercise.kind === 'fill' && (
        <p>
          <input
            type="text"
            value={fillText}
            disabled={phase === 'done'}
            onChange={(e) => setFillText(e.target.value)}
            aria-label="填空"
          />
        </p>
      )}

      {exercise.kind === 'truefalse' && (
        <div className="options">
          <button className={tfValue === true ? 'chosen' : ''} disabled={phase === 'done'} onClick={() => setTfValue(true)}>对</button>
          <button className={tfValue === false ? 'chosen' : ''} disabled={phase === 'done'} onClick={() => setTfValue(false)}>错</button>
        </div>
      )}

      {phase === 'answering' && (
        <button onClick={submit} disabled={!canSubmit()}>提交</button>
      )}

      {phase === 'done' && (
        <div className={`feedback ${correct ? 'right' : 'wrong'}`}>
          <strong>{correct ? '✓ 答对了！' : '✗ 再想想——'}</strong>
          <div className="why">{exercise.explain}</div>
          {!correct && <button onClick={retry}>再做一遍</button>}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/components/ExerciseItem.test.tsx`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add ExerciseItem component (choice/fill/truefalse)"
```

---

## Task 10: 练习区组件 `ExerciseSection`

**Files:**
- Create: `src/components/ExerciseSection.test.tsx`
- Create: `src/components/ExerciseSection.tsx`

- [ ] **Step 1: 写失败测试 `src/components/ExerciseSection.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import { ExerciseSection } from './ExerciseSection';
import type { Exercise } from '../lib/types';

const exercises: Exercise[] = [
  { id: 'b1', level: 'base', kind: 'truefalse', stem: '基础题一', answer: true, explain: '.' },
  { id: 'b2', level: 'base', kind: 'truefalse', stem: '基础题二', answer: true, explain: '.' },
  { id: 'p1', level: 'plus', kind: 'truefalse', stem: '提高题一', answer: true, explain: '.' },
];

test('分成"基础"和"提高"两组', () => {
  render(<ExerciseSection conceptId="c" exercises={exercises} />);
  expect(screen.getByRole('heading', { name: '基础题' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /提高题/ })).toBeInTheDocument();
  expect(screen.getByText('基础题一')).toBeInTheDocument();
  expect(screen.getByText('提高题一')).toBeInTheDocument();
});

test('显示做对题数（初始 0 / 3）', () => {
  render(<ExerciseSection conceptId="c" exercises={exercises} />);
  expect(screen.getByText(/0\s*\/\s*3/)).toBeInTheDocument();
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/components/ExerciseSection.test.tsx`
Expected: FAIL（`ExerciseSection` 不存在）。

- [ ] **Step 3: 写实现 `src/components/ExerciseSection.tsx`**

```tsx
import type { Exercise } from '../lib/types';
import { ExerciseItem } from './ExerciseItem';
import { conceptScore } from '../lib/progress';

export function ExerciseSection({ conceptId, exercises }: { conceptId: string; exercises: Exercise[] }) {
  const base = exercises.filter((e) => e.level === 'base');
  const plus = exercises.filter((e) => e.level === 'plus');
  const { correct, total } = conceptScore(conceptId, exercises.length);
  return (
    <section className="section exercise-section">
      <h3>练一练</h3>
      <p className="exercise-score">本概念已做对 {correct} / {total} 题（做对 ≥70% 就算过关啦，不用反复刷同样的题）</p>
      {base.length > 0 && (
        <div className="exercise-group">
          <h4>基础题</h4>
          {base.map((ex) => <ExerciseItem key={ex.id} conceptId={conceptId} exercise={ex} />)}
        </div>
      )}
      {plus.length > 0 && (
        <div className="exercise-group">
          <h4>提高题（想挑战一下的话再做）</h4>
          {plus.map((ex) => <ExerciseItem key={ex.id} conceptId={conceptId} exercise={ex} />)}
        </div>
      )}
    </section>
  );
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/components/ExerciseSection.test.tsx`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add ExerciseSection component"
```

---

## Task 11: 讲解区组件 `ExplainSection`

**Files:**
- Create: `src/components/ExplainSection.test.tsx`
- Create: `src/components/ExplainSection.tsx`

- [ ] **Step 1: 写失败测试 `src/components/ExplainSection.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import { ExplainSection } from './ExplainSection';
import type { ExplainBlock } from '../lib/types';

const blocks: ExplainBlock[] = [
  { type: 'p', text: '这是一段普通讲解。' },
  { type: 'callout', text: '这是一个高亮提醒。' },
  { type: 'table', headers: ['名称', '方向'], rows: [['钱', '收入'], ['楼层', '地上']] },
];

test('渲染普通段、高亮框、表格', () => {
  render(<ExplainSection blocks={blocks} />);
  expect(screen.getByText('这是一段普通讲解。')).toBeInTheDocument();
  expect(screen.getByText('这是一个高亮提醒。')).toBeInTheDocument();
  expect(screen.getByRole('table')).toBeInTheDocument();
  expect(screen.getByText('收入')).toBeInTheDocument();
});

test('高亮框带 callout 类', () => {
  render(<ExplainSection blocks={blocks} />);
  expect(screen.getByText('这是一个高亮提醒。').closest('.callout')).not.toBeNull();
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/components/ExplainSection.test.tsx`
Expected: FAIL（`ExplainSection` 不存在）。

- [ ] **Step 3: 写实现 `src/components/ExplainSection.tsx`**

```tsx
import type { ExplainBlock } from '../lib/types';

export function ExplainSection({ blocks }: { blocks: ExplainBlock[] }) {
  return (
    <section className="section explain">
      <h3>我们来弄明白</h3>
      {blocks.map((b, i) => {
        if (b.type === 'p') return <p key={i} style={{ whiteSpace: 'pre-line' }}>{b.text}</p>;
        if (b.type === 'callout') return <div key={i} className="callout" style={{ whiteSpace: 'pre-line' }}>{b.text}</div>;
        return (
          <table key={i}>
            <thead><tr>{b.headers.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
            <tbody>{b.rows.map((row, j) => <tr key={j}>{row.map((cell, k) => <td key={k}>{cell}</td>)}</tr>)}</tbody>
          </table>
        );
      })}
    </section>
  );
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/components/ExplainSection.test.tsx`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add ExplainSection component"
```

---

## Task 12: 小段组件 `ScenarioSection` / `DemoSection` / `ReflectionBox`

**Files:**
- Create: `src/components/ScenarioSection.tsx`
- Create: `src/components/DemoSection.tsx`
- Create: `src/components/ReflectionBox.tsx`
- Create: `src/components/ReflectionBox.test.tsx`

- [ ] **Step 1: 写 `src/components/ScenarioSection.tsx`**

```tsx
export function ScenarioSection({ text }: { text: string }) {
  return (
    <section className="section">
      <h3>先看个问题</h3>
      <div className="scenario" style={{ whiteSpace: 'pre-line' }}>{text}</div>
    </section>
  );
}
```

- [ ] **Step 2: 写 `src/components/DemoSection.tsx`**

```tsx
import type { Concept } from '../lib/types';
import { Widget } from '../widgets/Widget';

export function DemoSection({ demo }: { demo: Concept['demo'] }) {
  return (
    <section className="section">
      <h3>动手玩一玩</h3>
      <p style={{ whiteSpace: 'pre-line' }}>{demo.intro}</p>
      <Widget spec={demo.widget} />
    </section>
  );
}
```

- [ ] **Step 3: 写失败测试 `src/components/ReflectionBox.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReflectionBox } from './ReflectionBox';
import { getConceptProgress, saveReflection } from '../lib/progress';

test('显示提示语，初值取自进度', () => {
  saveReflection('c1', '负号代表相反方向');
  render(<ReflectionBox conceptId="c1" prompt="今天最重要的一点？" />);
  expect(screen.getByText('今天最重要的一点？')).toBeInTheDocument();
  expect(screen.getByRole('textbox')).toHaveValue('负号代表相反方向');
});

test('打字时即时存进度', async () => {
  render(<ReflectionBox conceptId="c2" prompt="说说看" />);
  await userEvent.type(screen.getByRole('textbox'), '正数往右，负数往左');
  expect(getConceptProgress('c2').reflection).toBe('正数往右，负数往左');
});
```

- [ ] **Step 4: 跑测试确认失败**

Run: `npx vitest run src/components/ReflectionBox.test.tsx`
Expected: FAIL（`ReflectionBox` 不存在）。

- [ ] **Step 5: 写实现 `src/components/ReflectionBox.tsx`**

```tsx
import { useState } from 'react';
import { getConceptProgress, saveReflection } from '../lib/progress';

export function ReflectionBox({ conceptId, prompt }: { conceptId: string; prompt: string }) {
  const [text, setText] = useState(() => getConceptProgress(conceptId).reflection);
  return (
    <section className="section reflection">
      <h3>当回小老师</h3>
      <p style={{ whiteSpace: 'pre-line' }}>{prompt}</p>
      <textarea
        value={text}
        onChange={(e) => { setText(e.target.value); saveReflection(conceptId, e.target.value); }}
        aria-label="小老师复盘"
        placeholder="用你自己的话写一两句…（也可以说给爸爸妈妈听，让他们帮你记）"
      />
    </section>
  );
}
```

- [ ] **Step 6: 跑测试确认通过**

Run: `npx vitest run src/components/ReflectionBox.test.tsx`
Expected: PASS。

- [ ] **Step 7: 提交**

```bash
git add -A && git commit -m "feat: add ScenarioSection, DemoSection, ReflectionBox components"
```

---

## Task 13: 概念页 `ConceptPage`

**Files:**
- Create: `src/components/ConceptPage.test.tsx`
- Create: `src/components/ConceptPage.tsx`

- [ ] **Step 1: 写失败测试 `src/components/ConceptPage.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConceptPage } from './ConceptPage';
import { conceptWhyNegatives } from '../data/unit-negatives/concept-1-why-negatives';
import { getConceptProgress } from '../lib/progress';

test('渲染概念标题、目标、五段式的小标题', () => {
  render(<ConceptPage concept={conceptWhyNegatives} hasPrev={false} hasNext={true} onPrev={() => {}} onNext={() => {}} />);
  expect(screen.getByText('为什么要有负数')).toBeInTheDocument();
  expect(screen.getByText('先看个问题')).toBeInTheDocument();
  expect(screen.getByText('我们来弄明白')).toBeInTheDocument();
  expect(screen.getByText('动手玩一玩')).toBeInTheDocument();
  expect(screen.getByText('练一练')).toBeInTheDocument();
  expect(screen.getByText('当回小老师')).toBeInTheDocument();
});

test('挂载时把这个概念标记为已访问', () => {
  render(<ConceptPage concept={conceptWhyNegatives} hasPrev={false} hasNext={true} onPrev={() => {}} onNext={() => {}} />);
  expect(getConceptProgress('why-negatives').visited).toBe(true);
});

test('"下一个"按钮触发 onNext；没有上一个时不显示"上一个"', async () => {
  const onNext = vi.fn();
  render(<ConceptPage concept={conceptWhyNegatives} hasPrev={false} hasNext={true} onPrev={() => {}} onNext={onNext} />);
  expect(screen.queryByRole('button', { name: /上一个/ })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: /下一个/ }));
  expect(onNext).toHaveBeenCalled();
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/components/ConceptPage.test.tsx`
Expected: FAIL（`ConceptPage` 不存在）。

- [ ] **Step 3: 写实现 `src/components/ConceptPage.tsx`**

```tsx
import { useEffect } from 'react';
import type { Concept } from '../lib/types';
import { markVisited } from '../lib/progress';
import { ScenarioSection } from './ScenarioSection';
import { ExplainSection } from './ExplainSection';
import { DemoSection } from './DemoSection';
import { ExerciseSection } from './ExerciseSection';
import { ReflectionBox } from './ReflectionBox';

type Props = {
  concept: Concept;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
};

export function ConceptPage({ concept, hasPrev, hasNext, onPrev, onNext }: Props) {
  useEffect(() => { markVisited(concept.id); }, [concept.id]);
  return (
    <article className="concept-page">
      <h2 className="concept-title">{concept.title}</h2>
      <p className="concept-goal">这一节学完，你要会：{concept.goal}</p>
      <ScenarioSection text={concept.scenario.text} />
      <ExplainSection blocks={concept.explain} />
      <DemoSection demo={concept.demo} />
      <ExerciseSection conceptId={concept.id} exercises={concept.exercises} />
      <ReflectionBox conceptId={concept.id} prompt={concept.reflectPrompt} />
      <nav className="concept-nav">
        {hasPrev ? <button onClick={onPrev}>← 上一个</button> : <span />}
        {hasNext ? <button onClick={onNext}>下一个 →</button> : <span />}
      </nav>
    </article>
  );
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/components/ConceptPage.test.tsx`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add ConceptPage assembling the five sections"
```

---

## Task 14: 侧栏目录 `Sidebar`

**Files:**
- Create: `src/components/Sidebar.test.tsx`
- Create: `src/components/Sidebar.tsx`

- [ ] **Step 1: 写失败测试 `src/components/Sidebar.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Sidebar } from './Sidebar';
import { markVisited } from '../lib/progress';
import type { Concept } from '../lib/types';

const mk = (id: string, title: string): Concept => ({
  id, title, goal: '.', scenario: { text: '.' }, explain: [], 
  demo: { intro: '.', widget: { kind: 'moneyLedger', start: 0, actions: [] } },
  exercises: [], reflectPrompt: '.',
});
const concepts = [mk('a', '为什么要有负数'), mk('b', '正负数的读写')];

test('列出所有概念，高亮当前', () => {
  render(<Sidebar concepts={concepts} currentId="b" onSelect={() => {}} />);
  expect(screen.getByText('为什么要有负数')).toBeInTheDocument();
  expect(screen.getByText('正负数的读写')).toBeInTheDocument();
  expect(screen.getByText('正负数的读写').closest('li')).toHaveClass('current');
});

test('学过的概念显示 ✓', () => {
  markVisited('a');
  render(<Sidebar concepts={concepts} currentId="a" onSelect={() => {}} />);
  expect(screen.getByText('为什么要有负数').closest('li')!.textContent).toContain('✓');
});

test('点击概念触发 onSelect', async () => {
  const onSelect = vi.fn();
  render(<Sidebar concepts={concepts} currentId="a" onSelect={onSelect} />);
  await userEvent.click(screen.getByText('正负数的读写'));
  expect(onSelect).toHaveBeenCalledWith('b');
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/components/Sidebar.test.tsx`
Expected: FAIL（`Sidebar` 不存在）。

- [ ] **Step 3: 写实现 `src/components/Sidebar.tsx`**

```tsx
import type { Concept } from '../lib/types';
import { getConceptProgress, conceptScore } from '../lib/progress';

export function Sidebar({ concepts, currentId, onSelect }: {
  concepts: Concept[]; currentId: string; onSelect: (id: string) => void;
}) {
  return (
    <nav className="sidebar">
      <h2>这个单元有这些</h2>
      <ul>
        {concepts.map((c) => {
          const visited = getConceptProgress(c.id).visited;
          const { correct, total } = conceptScore(c.id, c.exercises.length);
          return (
            <li key={c.id} className={c.id === currentId ? 'current' : ''}>
              <button onClick={() => onSelect(c.id)}>
                <span className="check">{visited ? '✓' : '○'}</span>
                <span className="title">{c.title}</span>
                {total > 0 && <span className="score">{correct}/{total}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/components/Sidebar.test.tsx`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add Sidebar with progress checkmarks"
```

---

## Task 15: 顶部进度条 `ProgressBar`

**Files:**
- Create: `src/components/ProgressBar.test.tsx`
- Create: `src/components/ProgressBar.tsx`

- [ ] **Step 1: 写失败测试 `src/components/ProgressBar.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import { ProgressBar } from './ProgressBar';

test('显示"概念 N / M"', () => {
  render(<ProgressBar unitTitle="正负数初步" currentIndex={1} total={5} />);
  expect(screen.getByText(/正负数初步/)).toBeInTheDocument();
  expect(screen.getByText(/2\s*\/\s*5/)).toBeInTheDocument();   // currentIndex 从 0 数，显示成第 2 个
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/components/ProgressBar.test.tsx`
Expected: FAIL（`ProgressBar` 不存在）。

- [ ] **Step 3: 写实现 `src/components/ProgressBar.tsx`**

```tsx
export function ProgressBar({ unitTitle, currentIndex, total }: {
  unitTitle: string; currentIndex: number; total: number;
}) {
  const pct = total > 0 ? Math.round(((currentIndex + 1) / total) * 100) : 0;
  return (
    <div className="topbar">
      <div className="progress-bar-wrap">
        <strong>{unitTitle}</strong>
        <div className="progress-bar-track"><div className="progress-bar-fill" style={{ width: `${pct}%` }} /></div>
        <span>概念 {currentIndex + 1} / {total}</span>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/components/ProgressBar.test.tsx`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add ProgressBar"
```

---

## Task 16: 总装 `App` + `main.tsx`

**Files:**
- Create: `src/App.test.tsx`
- Modify (rewrite): `src/App.tsx`
- Modify: `src/main.tsx`（确认引的是 `./styles.css`，渲染 `<App/>`；模板默认就是渲染 `<App/>`，主要确认没有残留 `import './index.css'`）

- [ ] **Step 1: 写失败测试 `src/App.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

test('默认显示单元第一个概念', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: '为什么要有负数' })).toBeInTheDocument();
});

test('点侧栏切换概念后，概念页跟着换', async () => {
  render(<App />);
  // 概念 1 的"下一个"会切到概念 2；M1 阶段单元里只有概念 1，所以这里改成断言侧栏里至少能点回自己、页面不崩
  await userEvent.click(screen.getByRole('button', { name: /为什么要有负数/ }));
  expect(screen.getByRole('heading', { name: '为什么要有负数' })).toBeInTheDocument();
});
```

> 注：M1 阶段单元里只有 1 个概念，"切换"和"下一个"还看不出效果；M2 加完概念 2–5 后，建议把第二个测试改成"点'下一个'后标题变成概念 2 的标题"。这里先保证 App 能渲染、点击不崩。

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/App.test.tsx`
Expected: FAIL（`App` 还是模板的样子，没有"为什么要有负数"标题）。

- [ ] **Step 3: 重写 `src/App.tsx`**

```tsx
import { useEffect, useReducer, useState } from 'react';
import { pilotUnit, conceptsInPilot } from './data';
import { subscribeProgress } from './lib/progress';
import { ProgressBar } from './components/ProgressBar';
import { Sidebar } from './components/Sidebar';
import { ConceptPage } from './components/ConceptPage';

function readHash(): string | null {
  const h = window.location.hash.replace(/^#\/?/, '');
  return h || null;
}

export function App() {
  const ids = conceptsInPilot.map((c) => c.id);
  const [currentId, setCurrentId] = useState<string>(() => {
    const fromHash = readHash();
    return fromHash && ids.includes(fromHash) ? fromHash : ids[0];
  });
  const [, forceRerender] = useReducer((x: number) => x + 1, 0);

  // 进度变化时重渲染（让侧栏的 ✓ / 分数刷新）
  useEffect(() => subscribeProgress(forceRerender), []);

  // currentId 变了 → 写回 hash
  useEffect(() => { window.location.hash = `#/${currentId}`; }, [currentId]);

  // 浏览器前进/后退改了 hash → 跟着切
  useEffect(() => {
    const onHash = () => { const h = readHash(); if (h && ids.includes(h)) setCurrentId(h); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const index = Math.max(0, ids.indexOf(currentId));
  const concept = conceptsInPilot[index];

  return (
    <div className="app">
      <ProgressBar unitTitle={pilotUnit.title} currentIndex={index} total={conceptsInPilot.length} />
      <div className="app-body">
        <Sidebar concepts={conceptsInPilot} currentId={currentId} onSelect={setCurrentId} />
        <main className="content">
          <ConceptPage
            concept={concept}
            hasPrev={index > 0}
            hasNext={index < conceptsInPilot.length - 1}
            onPrev={() => setCurrentId(ids[index - 1])}
            onNext={() => setCurrentId(ids[index + 1])}
          />
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 改 `src/main.tsx`** —— 确认长这样（去掉模板可能残留的 `import './index.css'`）：

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { App } from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 5: 跑全部测试**

Run: `npm run test:ci`
Expected: 全部 PASS。

- [ ] **Step 6: 跑 dev server 肉眼走查**

Run: `npm run dev`，浏览器打开。
Expected: 看到顶栏（正负数初步 / 概念 1 / 1）、左侧目录（一条"为什么要有负数"）、右侧完整的概念 1 页面：情境、讲解（含表格和高亮框）、记账本能点、8 道练习能答能判、复盘框能打字。点几道题再刷新页面，做对的题数和 ✓ 还在。Ctrl-C 停掉。

- [ ] **Step 7: 跑 build**

Run: `npm run build`
Expected: 成功。

- [ ] **Step 8: 提交**

```bash
git add -A && git commit -m "feat: wire App (sidebar + concept page + hash routing)"
```

---

## Task 17: GitHub Pages 部署 + M1 收尾

**Files:**
- Create: `.github/workflows/deploy.yml`

- [ ] **Step 1: 写 `.github/workflows/deploy.yml`**

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run test:ci
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

- [ ] **Step 2: 确认 `vite.config.ts` 里 `base: './'`** —— 任务 1 已设；用相对 base，部署到 `https://<用户名>.github.io/<仓库名>/` 这种路径下资源也能正确加载（本应用用 hash 路由，没有基于路径的路由，相对 base 不会有问题）。如果发现不是 `'./'`，改成 `'./'`。

- [ ] **Step 3: 提交**

```bash
git add -A && git commit -m "ci: add GitHub Pages deploy workflow"
```

- [ ] **Step 4: 推到 GitHub（需要人来做的一次性步骤）** —— 在仓库根执行（把 `<你的GitHub用户名>` 换掉；仓库名建议 `math-tutor`）：

```bash
gh repo create math-tutor --public --source=. --remote=origin --push
```

（没装 `gh` 的话：到 github.com 新建一个空仓库 `math-tutor`，然后 `git remote add origin <仓库地址>` && `git branch -M main` && `git push -u origin main`。）

- [ ] **Step 5: 在 GitHub 网页上开启 Pages（一次性，不能自动化）** —— 仓库 → Settings → Pages → Build and deployment → Source 选 **GitHub Actions**。然后回 Actions 标签看那个 workflow 跑完，拿到网址。

- [ ] **Step 6: 在 iPad Safari 打开那个网址，确认能正常用** —— 概念 1 完整可用、记账本能用手指点、练习能答能判、复盘能打字、刷新进度还在。

> 🏁 **里程碑 M1 完成。停下来给家长看，确认整体方向、风格、交互手感 OK，再继续 M2。** 如果家长想改概念粒度、讲解口吻、widget 形式，在这里反馈，调整后再做 M2。

---

# 里程碑 M2：补齐其余 4 个交互组件 + 概念 2–5（任务 18–26）

> M2 的每个 widget 任务都包含三件事：① 写 widget + 测试；② 在 `src/widgets/Widget.tsx` 里加一个 `case`；③ 提交。M2 的每个概念任务：① 把本计划给出的"情境+讲解+演示"原样落成 `Concept` 对象，② 照概念 1 的风格 + 逐题规格补全 `exercises`，③ 在 `src/data/unit-negatives/index.ts` 的 `concepts` 数组里 push 进去，④ 提交。

---

## Task 18: 交互组件 `Thermometer`（温度计）+ 接入派发器

**Files:**
- Create: `src/widgets/Thermometer.test.tsx`
- Create: `src/widgets/Thermometer.tsx`
- Modify: `src/widgets/Widget.tsx`（加 import + `case 'thermometer'`）

- [ ] **Step 1: 写失败测试 `src/widgets/Thermometer.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Thermometer } from './Thermometer';

const spec = { min: -30, max: 50, start: 20, markers: [
  { value: -2, label: '上海冬天最冷的早晨' },
  { value: 38, label: '上海夏天最热的下午' },
] } as const;

test('显示初始读数和单位', () => {
  render(<Thermometer {...spec} />);
  expect(screen.getByTestId('thermo-readout')).toHaveTextContent('20');
});

test('列出预设标记', () => {
  render(<Thermometer {...spec} />);
  expect(screen.getByText(/上海冬天最冷的早晨/)).toBeInTheDocument();
  expect(screen.getByText(/上海夏天最热的下午/)).toBeInTheDocument();
});

test('点"调低一点"按钮，读数下降', async () => {
  render(<Thermometer {...spec} />);
  await userEvent.click(screen.getByRole('button', { name: /调低/ }));
  // 读数应该比 20 小（具体步长见实现，至少不等于 20）
  expect(screen.getByTestId('thermo-readout')).not.toHaveTextContent('20℃');
});
```

> 说明：jsdom 里 `getBoundingClientRect` 全是 0，拖拽不好测；所以 Thermometer 除了拖拽，再提供"调高一点 / 调低一点"两个按钮（也对小孩子更友好），用按钮来测。

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/widgets/Thermometer.test.tsx`
Expected: FAIL（`Thermometer` 不存在）。

- [ ] **Step 3: 写实现 `src/widgets/Thermometer.tsx`**

```tsx
import { useRef, useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'thermometer' }>, 'kind'>;

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }

export function Thermometer({ min, max, start, markers = [] }: Props) {
  const [value, setValue] = useState(clamp(start, min, max));
  const tubeRef = useRef<HTMLDivElement>(null);

  function setFromClientY(clientY: number) {
    const el = tubeRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.height === 0) return;
    const fromBottom = clamp(rect.bottom - clientY, 0, rect.height);
    const ratio = fromBottom / rect.height;
    setValue(Math.round(min + ratio * (max - min)));
  }
  function onPointerDown(e: React.PointerEvent) {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setFromClientY(e.clientY);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (e.buttons === 1) setFromClientY(e.clientY);
  }

  const fillPct = ((value - min) / (max - min)) * 100;

  return (
    <div className="widget thermometer">
      <div className="scale" aria-hidden>
        <span>{max}℃</span><span>0℃</span><span>{min}℃</span>
      </div>
      <div
        className="tube"
        ref={tubeRef}
        style={{ height: 220 }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
      >
        <div className="mercury" style={{ height: `${fillPct}%` }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="readout" data-testid="thermo-readout">现在：{value}℃</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setValue((v) => clamp(v + 1, min, max))}>调高一点</button>
          <button onClick={() => setValue((v) => clamp(v - 1, min, max))}>调低一点</button>
          <button onClick={() => setValue(clamp(start, min, max))}>回到 {start}℃</button>
        </div>
        {markers.length > 0 && (
          <ul className="markers">
            {markers.map((m, i) => (
              <li key={i}>
                <button onClick={() => setValue(clamp(m.value, min, max))}>{m.value}℃</button> ← {m.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/widgets/Thermometer.test.tsx`
Expected: PASS。

- [ ] **Step 5: 在 `src/widgets/Widget.tsx` 接入** —— 加 `import { Thermometer } from './Thermometer';`，并在 `switch` 里加：

```tsx
    case 'thermometer':
      return <Thermometer {...spec} />;
```

- [ ] **Step 6: 跑全部测试**

Run: `npm run test:ci`
Expected: 全部 PASS。

- [ ] **Step 7: 提交**

```bash
git add -A && git commit -m "feat: add Thermometer widget"
```

---

## Task 19: 交互组件 `ElevatorFloors`（电梯楼层）+ 接入派发器

**Files:**
- Create: `src/widgets/ElevatorFloors.test.tsx`
- Create: `src/widgets/ElevatorFloors.tsx`
- Modify: `src/widgets/Widget.tsx`

楼层规则：负数 → 地下层显示成 `B|n|`（B1、B2…）；0 → `大堂`；正数 → `n楼`。

- [ ] **Step 1: 写失败测试 `src/widgets/ElevatorFloors.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ElevatorFloors, floorLabel } from './ElevatorFloors';

test('floorLabel：负=B层，0=大堂，正=N楼', () => {
  expect(floorLabel(-2)).toBe('B2');
  expect(floorLabel(-1)).toBe('B1');
  expect(floorLabel(0)).toBe('大堂');
  expect(floorLabel(3)).toBe('3楼');
});

test('点楼层按钮，电梯停过去并显示说明', async () => {
  render(<ElevatorFloors minFloor={-3} maxFloor={5} start={0} />);
  await userEvent.click(screen.getByRole('button', { name: 'B2' }));
  expect(screen.getByTestId('elevator-readout')).toHaveTextContent('-2');
  expect(screen.getByTestId('elevator-readout')).toHaveTextContent('B2');
});

test('当前楼层按钮带 here 类；地下层按钮带 underground 类', async () => {
  render(<ElevatorFloors minFloor={-3} maxFloor={5} start={0} />);
  await userEvent.click(screen.getByRole('button', { name: 'B1' }));
  expect(screen.getByRole('button', { name: 'B1' })).toHaveClass('here');
  expect(screen.getByRole('button', { name: 'B3' })).toHaveClass('underground');
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/widgets/ElevatorFloors.test.tsx`
Expected: FAIL（`ElevatorFloors` 不存在）。

- [ ] **Step 3: 写实现 `src/widgets/ElevatorFloors.tsx`**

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
  for (let f = maxFloor; f >= minFloor; f--) floors.push(f); // 从高到低排，符合直觉

  return (
    <div className="widget elevator">
      <div className="shaft">
        {floors.map((f) => (
          <button
            key={f}
            className={`floor-btn${f === floor ? ' here' : ''}${f < 0 ? ' underground' : ''}`}
            onClick={() => setFloor(f)}
          >
            {floorLabel(f)} {f === floor ? '🛗' : ''}
          </button>
        ))}
      </div>
      <div className="readout" data-testid="elevator-readout">
        电梯现在停在：{floorLabel(floor)}，用一个数表示就是 {floor}
        {floor < 0 && '（地下层，所以是负数）'}
        {floor === 0 && '（大堂就是 0，不上也不下）'}
        {floor > 0 && '（地面以上，所以是正数）'}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/widgets/ElevatorFloors.test.tsx`
Expected: PASS。

- [ ] **Step 5: 在 `src/widgets/Widget.tsx` 接入** —— 加 `import { ElevatorFloors } from './ElevatorFloors';`，`switch` 里加：

```tsx
    case 'elevatorFloors':
      return <ElevatorFloors {...spec} />;
```

- [ ] **Step 6: 跑全部测试**

Run: `npm run test:ci`
Expected: 全部 PASS。

- [ ] **Step 7: 提交**

```bash
git add -A && git commit -m "feat: add ElevatorFloors widget"
```

---

## Task 20: 交互组件 `NumberLine`（数轴）+ 接入派发器

**Files:**
- Create: `src/widgets/NumberLine.test.tsx`
- Create: `src/widgets/NumberLine.tsx`
- Modify: `src/widgets/Widget.tsx`

- [ ] **Step 1: 写失败测试 `src/widgets/NumberLine.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NumberLine, pxToValue } from './NumberLine';

test('pxToValue：把横坐标映射成吸附到刻度的数', () => {
  // 一条从 x=0 到 x=400 的数轴，代表 -10 到 10，step=1
  expect(pxToValue(0, 0, 400, -10, 10, 1)).toBe(-10);
  expect(pxToValue(400, 0, 400, -10, 10, 1)).toBe(10);
  expect(pxToValue(200, 0, 400, -10, 10, 1)).toBe(0);
  expect(pxToValue(210, 0, 400, -10, 10, 1)).toBe(0);   // 还在 0 的吸附范围
  expect(pxToValue(230, 0, 400, -10, 10, 1)).toBe(1);
  expect(pxToValue(-50, 0, 400, -10, 10, 1)).toBe(-10); // 超出左边界 → 夹回
});

test('渲染时显示当前读数', () => {
  render(<NumberLine min={-10} max={10} step={1} />);
  expect(screen.getByTestId('nl-readout')).toBeInTheDocument();
});

test('有 target 时，"跳到目标"按钮能把点放到目标并显示 ✓', async () => {
  render(<NumberLine min={-10} max={10} step={1} target={-4} />);
  await userEvent.click(screen.getByRole('button', { name: /跳到 -4/ }));
  expect(screen.getByTestId('nl-readout')).toHaveTextContent('-4');
  expect(screen.getByText(/到啦/)).toBeInTheDocument();
});
```

> 拖拽在 jsdom 里测不了（getBoundingClientRect 全 0），所以把"像素 → 数"的映射抽成纯函数 `pxToValue` 单独测；组件里除了拖，再给一组"← 往左一格 / 往右一格"按钮和（有 target 时）"跳到目标"按钮，方便操作也方便测。

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/widgets/NumberLine.test.tsx`
Expected: FAIL（`NumberLine` 不存在）。

- [ ] **Step 3: 写实现 `src/widgets/NumberLine.tsx`**

```tsx
import { useRef, useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'numberLine' }>, 'kind'>;

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }

/** 把数轴上的横坐标 clientX 映射成吸附到 step 的数；x0/x1 是数轴两端的横坐标 */
export function pxToValue(clientX: number, x0: number, x1: number, min: number, max: number, step: number): number {
  if (x1 === x0) return min;
  const ratio = clamp((clientX - x0) / (x1 - x0), 0, 1);
  const raw = min + ratio * (max - min);
  // 吸附到最近的刻度；正好落在两刻度中点时往下取（"round half down"），以匹配 nl-readout 测试
  const snapped = Math.floor(raw / step + 0.5 - 1e-9) * step;
  return clamp(snapped, min, max);
}

const W = 440, PAD = 20, Y = 50;          // SVG 画布参数
const x0 = PAD, x1 = W - PAD;

export function NumberLine({ min, max, step, target }: Props) {
  const [value, setValue] = useState(0 >= min && 0 <= max ? 0 : min);
  const svgRef = useRef<SVGSVGElement>(null);

  const toX = (v: number) => x0 + ((v - min) / (max - min)) * (x1 - x0);
  const ticks: number[] = [];
  for (let v = min; v <= max; v += step) ticks.push(v);

  function setFromClientX(clientX: number) {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return;
    // 把屏幕 clientX 换算到 SVG 的 viewBox 坐标，再换算成数轴两端坐标
    const svgX = ((clientX - rect.left) / rect.width) * W;
    setValue(pxToValue(svgX, x0, x1, min, max, step));
  }
  function onPointerDown(e: React.PointerEvent) {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setFromClientX(e.clientX);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (e.buttons === 1) setFromClientX(e.clientX);
  }

  const hitTarget = target !== undefined && value === target;

  return (
    <div className="widget number-line">
      <svg ref={svgRef} viewBox={`0 0 ${W} 100`} role="img" aria-label="数轴" onPointerDown={onPointerDown} onPointerMove={onPointerMove}>
        <line x1={x0} y1={Y} x2={x1} y2={Y} stroke="#888" strokeWidth={2} />
        {ticks.map((v) => (
          <g key={v}>
            <line x1={toX(v)} y1={Y - 6} x2={toX(v)} y2={Y + 6} stroke="#888" />
            <text x={toX(v)} y={Y + 22} textAnchor="middle" fontSize="12">{v}</text>
          </g>
        ))}
        {target !== undefined && (
          <text x={toX(target)} y={Y - 14} textAnchor="middle" fontSize="13" fill="#2f7d4f">目标:{target}</text>
        )}
        <circle className="nl-point" cx={toX(value)} cy={Y} r={9} />
      </svg>
      <div className="readout" data-testid="nl-readout">这个点现在停在：{value}</div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={() => setValue((v) => clamp(v - step, min, max))}>← 往左一格</button>
        <button onClick={() => setValue((v) => clamp(v + step, min, max))}>往右一格 →</button>
        {target !== undefined && <button onClick={() => setValue(clamp(target, min, max))}>跳到 {target}</button>}
      </div>
      {target !== undefined && (
        <p className={hitTarget ? 'target-hit' : 'target-miss'}>{hitTarget ? '✓ 到啦！这就是 ' + target : '把点拖到（或用按钮挪到）目标 ' + target}</p>
      )}
    </div>
  );
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/widgets/NumberLine.test.tsx`
Expected: PASS。

- [ ] **Step 5: 在 `src/widgets/Widget.tsx` 接入** —— 加 `import { NumberLine } from './NumberLine';`，`switch` 里加：

```tsx
    case 'numberLine':
      return <NumberLine {...spec} />;
```

- [ ] **Step 6: 跑全部测试**

Run: `npm run test:ci`
Expected: 全部 PASS。

- [ ] **Step 7: 提交**

```bash
git add -A && git commit -m "feat: add NumberLine widget"
```

---

## Task 21: 交互组件 `ScenarioCards`（综合情境卡）+ 接入派发器

**Files:**
- Create: `src/widgets/ScenarioCards.test.tsx`
- Create: `src/widgets/ScenarioCards.tsx`
- Modify: `src/widgets/Widget.tsx`

- [ ] **Step 1: 写失败测试 `src/widgets/ScenarioCards.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScenarioCards } from './ScenarioCards';

const cards = [
  { prompt: '吐鲁番盆地比海平面低 155 米，海拔记作？', sign: '-' as const, value: 155, unit: '米' },
  { prompt: '今天比昨天暖了 3℃，气温变化记作？', sign: '+' as const, value: 3, unit: '℃' },
];

test('显示第一张卡', () => {
  render(<ScenarioCards cards={cards} />);
  expect(screen.getByText(/吐鲁番盆地/)).toBeInTheDocument();
});

test('选对正负号 + 填对数 → 判对，能进下一张', async () => {
  render(<ScenarioCards cards={cards} />);
  await userEvent.click(screen.getByRole('button', { name: /负数/ }));
  await userEvent.type(screen.getByRole('spinbutton'), '155');
  await userEvent.click(screen.getByRole('button', { name: '确认' }));
  expect(screen.getByText(/答对了/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /下一张/ }));
  expect(screen.getByText(/今天比昨天暖/)).toBeInTheDocument();
});

test('选错正负号 → 判错并给出正确答案', async () => {
  render(<ScenarioCards cards={cards} />);
  await userEvent.click(screen.getByRole('button', { name: /正数/ }));
  await userEvent.type(screen.getByRole('spinbutton'), '155');
  await userEvent.click(screen.getByRole('button', { name: '确认' }));
  expect(screen.getByText(/再想想|不对/)).toBeInTheDocument();
  expect(screen.getByText(/-155/)).toBeInTheDocument();
});

test('全部答完显示完成', async () => {
  render(<ScenarioCards cards={[cards[0]]} />);
  await userEvent.click(screen.getByRole('button', { name: /负数/ }));
  await userEvent.type(screen.getByRole('spinbutton'), '155');
  await userEvent.click(screen.getByRole('button', { name: '确认' }));
  await userEvent.click(screen.getByRole('button', { name: /完成|下一张/ }));
  expect(screen.getByText(/全部完成|都做完了/)).toBeInTheDocument();
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `npx vitest run src/widgets/ScenarioCards.test.tsx`
Expected: FAIL（`ScenarioCards` 不存在）。

- [ ] **Step 3: 写实现 `src/widgets/ScenarioCards.tsx`**

```tsx
import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'scenarioCards' }>, 'kind'>;
type Phase = 'answering' | 'checked' | 'finished';

export function ScenarioCards({ cards }: Props) {
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('answering');
  const [sign, setSign] = useState<'+' | '-' | null>(null);
  const [num, setNum] = useState('');
  const [right, setRight] = useState(false);

  if (phase === 'finished') {
    return <div className="widget scenario-cards"><p>🎉 这一组情境卡都做完了！</p></div>;
  }

  const card = cards[idx];
  const correctAnswer = `${card.sign === '-' ? '-' : ''}${card.value}`;

  function check() {
    const ok = sign === card.sign && Number(num) === card.value;
    setRight(ok);
    setPhase('checked');
  }
  function next() {
    if (idx + 1 >= cards.length) { setPhase('finished'); return; }
    setIdx(idx + 1);
    setPhase('answering'); setSign(null); setNum(''); setRight(false);
  }

  return (
    <div className="widget scenario-cards">
      <p className="progress-dots">第 {idx + 1} 张 / 共 {cards.length} 张</p>
      <div className="card">{card.prompt}</div>
      <div className="controls">
        <span>这个数是：</span>
        <button className={sign === '+' ? 'chosen' : ''} disabled={phase === 'checked'} onClick={() => setSign('+')}>正数（＋）</button>
        <button className={sign === '-' ? 'chosen' : ''} disabled={phase === 'checked'} onClick={() => setSign('-')}>负数（－）</button>
        <input type="number" value={num} disabled={phase === 'checked'} onChange={(e) => setNum(e.target.value)} aria-label="数值" style={{ width: 90 }} />
        <span>{card.unit}</span>
      </div>
      {phase === 'answering' && <button disabled={sign === null || num.trim() === ''} onClick={check}>确认</button>}
      {phase === 'checked' && (
        <div className={`feedback ${right ? 'right' : 'wrong'}`}>
          <strong>{right ? '✓ 答对了！' : '✗ 再想想——'}</strong> 正确答案是 {correctAnswer} {card.unit}。
          <div><button onClick={next}>{idx + 1 >= cards.length ? '完成' : '下一张 →'}</button></div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `npx vitest run src/widgets/ScenarioCards.test.tsx`
Expected: PASS。

- [ ] **Step 5: 在 `src/widgets/Widget.tsx` 接入** —— 加 `import { ScenarioCards } from './ScenarioCards';`，`switch` 里加：

```tsx
    case 'scenarioCards':
      return <ScenarioCards {...spec} />;
```

- [ ] **Step 6: 跑全部测试**

Run: `npm run test:ci`
Expected: 全部 PASS。

- [ ] **Step 7: 提交**

```bash
git add -A && git commit -m "feat: add ScenarioCards widget"
```

---

## Task 22: 概念 2 内容数据 — 正负数的读写（0 既不正也不负）

**Files:**
- Create: `src/data/unit-negatives/concept-2-read-write.ts`
- Modify: `src/data/unit-negatives/index.ts`（import + push 进 `concepts`）

**完整给出的部分**（原样落成 `Concept` 字段；id `read-write`，title「正负数的读写」）：

- **goal**：`会读、会写带 ＋ 或 － 号的数；知道"0"很特别——它既不是正数，也不是负数，是正数和负数的"分界点"。`
- **scenario.text**：`上海一年里，气温能差出 40 多度。最冷的冬天早晨，新闻里说"今天最低 －2℃"；最热的夏天下午，能到 38℃。冰箱的冷冻室更夸张，常年 －18℃。\n这些数怎么读？怎么写？那个 0℃ 又算什么——算"冷"还是"不冷"？这一节就把它们说清楚。`
- **explain**（按顺序）：
  1. `{type:'p', text:'像 5、38、100 这样，比 0 大的数，叫**正数**。写的时候前面可以加个 ＋ 号（读作"正"），比如 ＋38，读作"正三十八"；不加 ＋ 号也行，平时我们写 38 就默认是正数。'}`
  2. `{type:'p', text:'像 －2、－18、－155 这样，比 0 小的数，叫**负数**。前面那个 － 号（读作"负"）**一定要写**，不能省！－2 读作"负二"，－18 读作"负十八"。'}`
  3. `{type:'callout', text:'你发现没有？0 很特别——它不比 0 大，也不比 0 小（它就是 0 本身）。所以 **0 既不是正数，也不是负数**。它像一条分界线：往一边是正数，往另一边是负数。气温 0℃ 就是"结冰和不结冰的临界点"，不算零上也不算零下。'}`
  4. `{type:'table', headers:['怎么写','怎么读','是正数还是负数'], rows:[['＋38（或 38）','正三十八','正数'],['－2','负二','负数'],['－18','负十八','负数'],['0','零','既不是正数也不是负数']]}`
  5. `{type:'p', text:'下面这个温度计，你可以拖动它（或者点"调高一点/调低一点"），也可以点那几个标记直接跳过去。一边玩一边想：什么时候读数前面会冒出一个 － 号？'}`
- **demo.intro**：`拖一拖温度计，或者点下面那几个上海常见的温度看看。注意：从 0℃ 往下，读数就要带 － 号了——那代表"零下"。`
- **demo.widget**：`{ kind:'thermometer', min:-30, max:50, start:20, markers:[{value:38,label:'上海夏天最热的下午'},{value:0,label:'水开始结冰的临界点'},{value:-2,label:'上海冬天最冷的早晨'},{value:-18,label:'冰箱冷冻室'}] }`
- **reflectPrompt**：`今天最重要的一点是什么？说说看：0 为什么"既不是正数也不是负数"？读 －18 的时候，那个 － 号能不能不读出来？`

**练习题逐题规格**（8 道，6 base + 2 plus；照概念 1 的 `Exercise` 写法补全，`explain` 要点出"为什么"，不只给答案）：

| id | level | kind | 考什么 / 题干草稿 | 答案 | explain 要点 | 读题陷阱？ |
|----|-------|------|------------------|------|--------------|-----------|
| q1 | base | choice | 下面哪个数是负数？选项：8 / 0 / －3 / ＋5 | 索引 2（－3） | 负数就是比 0 小、前面带 － 号的数；0 不是负数，＋5 和 8 是正数 | 否 |
| q2 | base | fill | "零下七度"用一个数表示，写作 ＿＿℃ | -7 | 零下 = 负，且 － 号不能省 | 否 |
| q3 | base | choice | 关于 0，下面说法对的是？选项：0 是最小的正数 / 0 是最大的负数 / 0 既不是正数也不是负数 / 0 是负数 | 索引 2 | 0 不比 0 大也不比 0 小，所以两边都不沾 | 否 |
| q4 | base | fill | 把 ＋15 这个数，去掉那个可以省略的符号，写作 ＿＿ | 15 | 正数前面的 ＋ 可以省；要是 －15，那个 － 就不能省 | 否（顺带强调正负号的区别）|
| q5 | base | truefalse | "－18℃ 比 0℃ 冷"——对还是错？ | 对（true）| －18 比 0 小，温度越小越冷 | 否（为概念 4 铺垫）|
| q6 | base | choice | 冰箱冷藏室大约 4℃，冷冻室大约 －18℃。哪个数前面要写 － 号？选项：4 / －18 / 两个都要 / 两个都不要 | 索引 1（－18）| 冷冻室是零下，是负数；冷藏室 4℃ 是零上，是正数 | 否 |
| q7 | plus | fill | 天气预报："明天最低气温 0℃。"这个 0℃，是正数还是负数？（填"正数""负数"或"都不是"）| 都不是 | 0 既不是正数也不是负数——这题就是要你别被"它是个温度，总得算一边吧"带跑 | 是 |
| q8 | plus | choice | 小明说"我把 －5 写成 5，反正都是五"。他错在哪？选项：没错，一样的 / 漏了 － 号，意思完全反了，－5 比 0 小、5 比 0 大 / 应该写成 ＋5 / 5 也要加 － 号 | 索引 1 | － 号不是装饰，它告诉你这个数在 0 的哪一边；漏了它，"零下五度"就变成"零上五度"了 | 是（读/写时漏看符号）|

- [ ] **Step 1: 写 `src/data/unit-negatives/concept-2-read-write.ts`** —— 按上面"完整给出的部分"原样落字段，按"练习题逐题规格"补全 8 道 `Exercise`，导出 `export const conceptReadWrite: Concept = { ... }`。

- [ ] **Step 2: 在 `src/data/unit-negatives/index.ts` 接入** —— 加 `import { conceptReadWrite } from './concept-2-read-write';`，把 `conceptReadWrite` 加到 `concepts` 数组（放在 `conceptWhyNegatives` 后面）。

- [ ] **Step 3: 确认编译 + 跑测试**

Run: `npx tsc -b && npm run test:ci`
Expected: 编译无错，测试全 PASS。

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat: add concept 2 (read/write of signed numbers)"
```

---

## Task 23: 概念 3 内容数据 — 数轴上的正负数

**Files:**
- Create: `src/data/unit-negatives/concept-3-number-line.ts`
- Modify: `src/data/unit-negatives/index.ts`

**完整给出的部分**（id `number-line`，title「数轴上的正负数」）：

- **goal**：`知道"数轴"就是一条标好方向、定好"0 在哪、一格多大"的直线；会在数轴上找一个数的位置，也会读出数轴上某个点代表几。`
- **scenario.text**：`想象地铁某一条线，你把你家最近的那一站定成"0 站"。往一个方向坐，1 站、2 站、3 站…；往相反方向坐，也是 1 站、2 站、3 站…可这俩"3 站"明明在相反的两头，光说"3 站"会搞混！\n数学家想了个办法：画一条直线，左边的方向用负数，右边的方向用正数，"0 站"就是 0。这条线，叫"数轴"。今天就来认识它。`
- **explain**：
  1. `{type:'p', text:'一条直线，要变成"数轴"，得讲清楚三件事：① **原点**——0 在哪儿（通常画个 0 标在那）；② **正方向**——一般规定向右是正方向，画个箭头；③ **单位长度**——一格代表多大（比如一格 = 1）。三样齐了，这条线就是数轴。'}`
  2. `{type:'p', text:'有了数轴，每个数都有自己的"座位"：0 坐在原点上；正数都坐在 0 的**右边**，越往右越大；负数都坐在 0 的**左边**，越往左越小。比如 3 在 0 右边第 3 格，－3 在 0 左边第 3 格——一左一右，正好对称。'}`
  3. `{type:'callout', text:'你发现没有？－3 和 3，到 0 的"距离"是一样的（都是 3 格），只是方向相反。所以在数轴上找 －3：从 0 出发，往左数 3 格就到了。读数轴上的点也一样：看它在 0 的哪边（定正负），再数它离 0 几格（定大小）。'}`
  4. `{type:'p', text:'下面这条数轴上有个点，你可以用手指拖着它走（或者点"往左一格 / 往右一格"），看看它停在哪个数上。试试把它放到 －4 那块"石头"上。'}`
- **demo.intro**：`拖动那个绿点，或者用按钮一格一格挪。先随便玩，再试试"跳到 -4"——感受一下：负数就在 0 的左边。`
- **demo.widget**：`{ kind:'numberLine', min:-10, max:10, step:1, target:-4 }`
- **reflectPrompt**：`今天最重要的一点是什么？说说看：一条直线要满足哪三个条件，才能叫"数轴"？在数轴上，负数都在 0 的哪一边？`

**练习题逐题规格**（6 base + 2 plus）：

| id | level | kind | 考什么 / 题干草稿 | 答案 | explain 要点 | 陷阱？ |
|----|-------|------|------------------|------|--------------|--------|
| q1 | base | choice | 一条直线要成为数轴，必须有的是？选项：原点、正方向、单位长度，三个都要 / 只要有 0 就行 / 只要有箭头就行 / 只要画得直就行 | 索引 0 | 三要素缺一不可，少了哪个都没法在上面准确"安放"数 | 否 |
| q2 | base | choice | 在数轴上，数 5 和数 0 比，5 在 0 的哪边？选项：左边 / 右边 / 同一个位置 / 说不准 | 索引 1（右边）| 正数都在 0 右边 | 否 |
| q3 | base | choice | 数轴上，－6 在 0 的哪边、离 0 几格（一格=1）？选项：右边 6 格 / 左边 6 格 / 左边 0.6 格 / 就在 0 上 | 索引 1（左边 6 格）| 负数在 0 左边；－6 离 0 是 6 格 | 否 |
| q4 | base | fill | 数轴上从 0 往左数 3 格，到的那个数是 ＿＿ | -3 | 往左 = 负方向，数 3 格就是 －3 | 否 |
| q5 | base | truefalse | "数轴上，－3 和 3 到 0 的距离一样远"——对吗？ | 对（true）| 都离 0 三格，只是一个在左一个在右 | 否 |
| q6 | base | choice | 下面哪个点的位置在数轴上离 0 最远？选项：－7 / 2 / 0 / 5 | 索引 0（－7）| 离 0 多远只看"几格"，不看正负——－7 离 0 是 7 格，最远 | 否（区分"远近"和"大小"，为概念 4 铺垫）|
| q7 | plus | fill | 一条数轴，0 的右边第 1 格写着 2（也就是一格代表 2）。那么 0 的左边第 2 格，那个数是 ＿＿ | -4 | 一格 = 2，往左两格 = 离 0 有 4，方向是负 → －4。读题先看清"一格多大" | 是（默认一格=1 的会答 －2）|
| q8 | plus | choice | 小红说"数轴上，数越大的点，离 0 一定越远"。对吗？选项：对 / 不对，比如 5 比 －7 大，但 5 离 0 是 5 格、－7 离 0 是 7 格，反而 －7 离 0 更远 | 索引 1 | "大小"是数轴上左右的先后；"离 0 远近"是格数。两回事，别混 | 是（概念混淆）|

- [ ] **Step 1: 写 `src/data/unit-negatives/concept-3-number-line.ts`**（同 Task 22 的方式，导出 `conceptNumberLine`）。
- [ ] **Step 2: 在 `index.ts` 接入**（import + push，放概念 2 后）。
- [ ] **Step 3: `npx tsc -b && npm run test:ci`** —— Expected: 全 PASS。
- [ ] **Step 4: 提交** —— `git add -A && git commit -m "feat: add concept 3 (numbers on the number line)"`

---

## Task 24: 概念 4 内容数据 — 比较大小（数轴上越往左越小）

**Files:**
- Create: `src/data/unit-negatives/concept-4-compare.ts`
- Modify: `src/data/unit-negatives/index.ts`

**完整给出的部分**（id `compare`，title「比较大小」）：

- **goal**：`会比两个数谁大谁小：在数轴上，**越往右的数越大，越往左的数越小**。所以——任何正数都比 0 大，任何负数都比 0 小，正数比负数大；两个负数里，那个"看起来数字大"的反而小（－5 比 －3 小）。`
- **scenario.text**：`去过商场地下停车场吧？B1 在地面下面一层，B2 还要再下一层，B3 更深。那"哪一层最'高'？"——肯定是越往上的越高。\n如果把地面记作 0，B1 是 －1，B2 是 －2，B3 是 －3……问题来了：－1 和 －3，哪个数大？很多人一看 "3 比 1 大"就答 －3 大——错！这一节就把"谁大谁小"彻底搞清楚。`
- **explain**：
  1. `{type:'p', text:'比大小，记住一句话就够了：**在数轴上，谁在右边谁就大，谁在左边谁就小。**（因为数轴向右是正方向，越往右，数越大。）'}`
  2. `{type:'p', text:'用这句话一推就明白：① 正数都在 0 右边 → 任何正数都比 0 大；② 负数都在 0 左边 → 任何负数都比 0 小；③ 正数在右、负数在左 → 任何正数都比任何负数大（哪怕是 1 也比 －100 大）。'}`
  3. `{type:'callout', text:'最容易错的是两个负数比大小。在数轴上，－5 在 －3 的**左边**（离 0 更远那边），所以 **－5 比 －3 小**，也就是 －5 ＜ －3。规律：两个负数，前面的数字看着越大，这个数反而越小。就像 B5 层比 B3 层更"低"。'}`
  4. `{type:'table', headers:['比一比','谁大','一句话理由'], rows:[['3 和 0','3 大','正数在 0 右边'],['0 和 －4','0 大','负数在 0 左边'],['2 和 －100','2 大','正数永远比负数大'],['－3 和 －5','－3 大','在数轴上 －3 在 －5 的右边'],['－1 和 －2','－1 大','－1 离 0 近，更靠右']]}`
  5. `{type:'p', text:'下面这个电梯，点不同的楼层按钮看看。一边点一边想：B3 楼和 2 楼，哪个"高"？换成数 －3 和 2，哪个"大"？'}`
- **demo.intro**：`点点这些楼层按钮。地下层（B 层）是负数，地面是 0，地上是正数。想一想：往上 = 数变大，往下 = 数变小。`
- **demo.widget**：`{ kind:'elevatorFloors', minFloor:-3, maxFloor:8, start:0 }`
- **reflectPrompt**：`今天最重要的一点是什么？说说看：在数轴上怎么一眼看出两个数谁大？为什么 －5 比 －3 小（明明 5 比 3 大呀）？`

**练习题逐题规格**（6 base + 2 plus；后面几道带"读题陷阱"或正是这个单元最易错的点）：

| id | level | kind | 考什么 / 题干草稿 | 答案 | explain 要点 | 陷阱？|
|----|-------|------|------------------|------|--------------|------|
| q1 | base | choice | 下面哪个填法对？"3 ＿ 0" 选项：3 ＞ 0 / 3 ＜ 0 / 3 = 0 / 说不准 | 索引 0 | 正数都比 0 大 | 否 |
| q2 | base | choice | "－4 ＿ 0" 该填？选项：＞ / ＜ / = / 说不准 | 索引 1（＜）| 负数都比 0 小 | 否 |
| q3 | base | choice | "2 ＿ －100" 该填？选项：＞ / ＜ / = | 索引 0（＞）| 再小的正数也比再"大"的负数大 | 否 |
| q4 | base | choice | "－3 ＿ －5" 该填？选项：＞ / ＜ / = | 索引 0（＞）| 数轴上 －3 在 －5 右边，所以 －3 比 －5 大 | 是（最经典的坑）|
| q5 | base | choice | 把这几个数从小到大排：－2、3、0、－5。哪个排列对？选项：－5、－2、0、3 / －2、－5、0、3 / 3、0、－2、－5 / 0、－2、－5、3 | 索引 0 | 从小到大 = 从数轴左边往右边读：最左是 －5，然后 －2、0、3 | 是（排负数的顺序最容易乱）|
| q6 | base | truefalse | "电梯里 B3 层比 B1 层更低，所以 －3 比 －1 小。"——对吗？ | 对（true）| 楼层越往下越低，对应数越往左越小 | 否（用生活直觉巩固）|
| q7 | plus | choice | 上海某天早晨 －2℃，前一天早晨 －5℃。哪天**更冷**？哪个数**更小**？选项：－5℃ 那天更冷，－5 更小 / －2℃ 那天更冷，－2 更小 / 两天一样 / 没法比 | 索引 0 | 温度越低越冷 = 数越小；－5 比 －2 小，所以 －5℃ 那天更冷 | 是（"更冷"和"更小"要对上，别被 5＞2 误导）|
| q8 | plus | choice | 小刚说"负数前面的数字越大，这个负数就越大，所以 －100 比 －1 大"。他错在哪？选项：没错 / 错了，负数前面数字越大，离 0 越远、越靠数轴左边，反而越小，所以 －100 比 －1 小 / 应该说一样大 / －100 不是负数 | 索引 1 | "前面的数字"是"离 0 多远"，不是"大小"。离 0 越远的负数越往左，越小 | 是（概念混淆，本单元头号错因）|

- [ ] **Step 1: 写 `src/data/unit-negatives/concept-4-compare.ts`**（导出 `conceptCompare`）。
- [ ] **Step 2: 在 `index.ts` 接入**（放概念 3 后）。
- [ ] **Step 3: `npx tsc -b && npm run test:ci`** —— Expected: 全 PASS。
- [ ] **Step 4: 提交** —— `git add -A && git commit -m "feat: add concept 4 (comparing positive and negative numbers)"`

---

## Task 25: 概念 5 内容数据 — 用正负数表示生活中的量（综合）

**Files:**
- Create: `src/data/unit-negatives/concept-5-apply.ts`
- Modify: `src/data/unit-negatives/index.ts`

**完整给出的部分**（id `apply`，title「用正负数表示生活中的量」）：

- **goal**：`遇到一个生活情境，会先想清楚"哪个方向算正、哪个方向算负"，再用一个带符号的数把它记下来；并且能反过来——看到一个带符号的数，说出它在这个情境里是什么意思。`
- **scenario.text**：`前面几节，我们认识了负数、学了读写、在数轴上排了队、比了大小。这一节做个"大集合"：把负数用到各种地方——海拔、楼层、家里的收支、气温的变化、上学迟到还是早到……\n关键就一句话：先定"正方向"是哪边，剩下的就顺理成章了。`
- **explain**：
  1. `{type:'p', text:'用正负数记一件事，分两步：**第一步，定方向**——题目里往往会说（或暗示）"把某一边当作正"；**第二步，看这件事在正方向还是反方向**，正方向就写正数，反方向就写负数。'}`
  2. `{type:'table', headers:['情境','常见的"正方向"约定','于是这样记'], rows:[['海拔','比海平面高算正','珠峰高 8848 米 → ＋8848；吐鲁番盆地低 155 米 → －155'],['楼层','地面以上算正（地面=0）','3 楼 → ＋3；地下 2 层 → －2'],['家庭收支','收入算正','妈妈发工资进 5000 → ＋5000；交水电费 200 → －200'],['气温变化','升温算正','比昨天暖 3℃ → ＋3；比昨天冷 4℃ → －4'],['迟到早到','迟到算正','迟到 5 分钟 → ＋5；早到 5 分钟 → －5']]}`
  3. `{type:'callout', text:'你发现没有？"正方向"是人为约定的，换一个约定，正负号就反过来。所以读题时一定要先抓住那句"把……算作正"——它在哪边，你的正数就往哪边。题里要是说"迟到算正"，那"早到"就只能是负数了，可别想当然觉得"早到是好事就该是正的"。'}`
  4. `{type:'p', text:'下面这一叠"情境卡"，一张一张来：先选这个数是正还是负，再填上数字，确认看看对不对。'}`
- **demo.intro**：`一张一张过：先想"哪边算正"，再决定填正数还是负数，最后填数字。最后那张有点小陷阱，看清题目里是怎么约定的。`
- **demo.widget**：
```ts
{
  kind: 'scenarioCards',
  cards: [
    { prompt: '珠穆朗玛峰比海平面高 8848 米。它的海拔（比海平面高算正）记作？', sign: '+', value: 8848, unit: '米' },
    { prompt: '吐鲁番盆地比海平面低 155 米。它的海拔记作？', sign: '-', value: 155, unit: '米' },
    { prompt: '电梯停在地下 2 层（地面记作 0，地面以上算正）。用一个数表示这一层：', sign: '-', value: 2, unit: '层' },
    { prompt: '妈妈这个月交了 200 元水电费（收入算正）。这笔记作？', sign: '-', value: 200, unit: '元' },
    { prompt: '今天比昨天暖了 3℃（升温算正）。气温的变化记作？', sign: '+', value: 3, unit: '℃' },
    { prompt: '规定"迟到记作正数"。小红今天比上课时间早到了 5 分钟，她记作？', sign: '-', value: 5, unit: '分钟' },
  ],
}
```
- **reflectPrompt**：`今天最重要的一点是什么？说说看：用正负数记一件事，要先做哪一步？为什么"早到 5 分钟"有时候要记成 －5？`

**练习题逐题规格**（6 base + 2 plus；最后两道是"读题陷阱"）：

| id | level | kind | 考什么 / 题干草稿 | 答案 | explain 要点 | 陷阱？|
|----|-------|------|------------------|------|--------------|------|
| q1 | base | fill | 比海平面高 120 米，海拔记作 ＿＿ 米（比海平面高算正）| +120 | 高于海平面 = 正方向 | 否 |
| q2 | base | fill | 比海平面低 60 米，海拔记作 ＿＿ 米 | -60 | 低于海平面 = 反方向 = 负 | 否 |
| q3 | base | fill | 收入算正。爸爸发工资进账 6000 元，记作 ＿＿ 元 | +6000 | 收入是正方向 | 否 |
| q4 | base | fill | 收入算正。交了 300 元培训班费，这笔支出记作 ＿＿ 元 | -300 | 支出和收入相反，是负数 | 否 |
| q5 | base | choice | "海拔 －155 米"是什么意思？选项：在海平面下面 155 米 / 在海平面上面 155 米 / 离海边 155 米 / 海拔有 155 米高 | 索引 0 | 负的海拔 = 比海平面低；－155 就是低 155 米 | 否（反过来"读数→意思"）|
| q6 | base | choice | 地面记作 0、地上算正。下面哪个数表示"地下三层"？选项：3 / －3 / 0 / 33 | 索引 1（－3）| 地下 = 反方向 = 负；地下三层 → －3 | 否 |
| q7 | plus | choice | 规定"向东走记作正数"。小明先向东走了 50 米——记作 ＋50 米；然后他向**西**走 50 米，这一段记作？选项：＋50 米 / －50 米 / 0 米 / 100 米 | 索引 1（－50 米）| 向西和向东相反；既然向东是正，向西就是负，记 －50 | 是（看清是"东"还是"西"）|
| q8 | plus | choice | 题目说"迟到记作正数"。乐乐今天**早到**了 8 分钟，应该记作？选项：＋8 分钟（早到是好事，记正的）/ －8 分钟（早到和迟到相反，迟到是正，早到就是负）/ 0 分钟 / 8 分钟 | 索引 1 | 别被"早到是好事"带跑——这里的正负只看"和约定的正方向同向还是反向"。迟到是正，早到就是负 | 是（"好/坏"≠"正/负"，最易想当然）|

- [ ] **Step 1: 写 `src/data/unit-negatives/concept-5-apply.ts`**（导出 `conceptApply`）。
- [ ] **Step 2: 在 `index.ts` 接入**（放概念 4 后）。
- [ ] **Step 3: `npx tsc -b && npm run test:ci`** —— Expected: 全 PASS。
- [ ] **Step 4: 提交** —— `git add -A && git commit -m "feat: add concept 5 (using signed numbers in real life)"`

---

## Task 26: M2 收尾 —— 走查整个单元 + 对照验收清单

**Files:**
- 可能小改若干（按走查发现的问题）

- [ ] **Step 1: 跑全部测试**

Run: `npm run test:ci`
Expected: 全部 PASS。

- [ ] **Step 2: `npm run build`** —— Expected: 成功。

- [ ] **Step 3: `npm run dev` 肉眼走查整个单元** —— 对照设计文档 `docs/数学提前学交互工具_设计方案.md` §11 的验收清单逐条看：
  - 5 个概念在侧栏都列出来，能点开，能用"上一个/下一个"走完一圈；顶部进度条对得上（概念 1/5 … 5/5）。
  - 每个概念五段式齐全：情境文字、讲解（含表格/高亮框）、对应的交互演示能用、8 道练习能答能判且有"为什么"、复盘框能打字。
  - 5 个交互组件分别在概念 1/2/3/4/5 出现：记账本、温度计、数轴、电梯、综合情境卡——每个都能用鼠标点（iPad 上能用手指操作的那些，按钮版兜底也在）。
  - 做几道题、写点复盘、刷新页面——进度（✓、做对题数、复盘文字）都还在。
  - 讲解口吻是口语化的，例子是上海本地化的；每个概念里至少有 1–2 道明显的"读题陷阱"题（概念 1 q7/q8、概念 2 q7/q8、概念 3 q7/q8、概念 4 q4/q5/q7/q8、概念 5 q7/q8）。
  - 在 iPad Safari 上打开线上网址，整体可用、不白屏、布局没乱（窄屏时侧栏变成顶部那一条）。

- [ ] **Step 4: 把走查发现的小问题修掉**（文案错别字、布局小毛病、某个 widget 在窄屏挤了等），每修一类提交一次。

- [ ] **Step 5: 推到 GitHub，确认 Actions 跑绿、线上更新**

```bash
git push
```
然后到 GitHub 仓库 Actions 标签确认 workflow 通过，刷新线上网址看到完整的 5 个概念。

> 🏁 **里程碑 M2 完成。"正负数初步"整个单元的交互学习工具齐活。** 之后要做其余 5 个单元（复习与提高、小数乘除法、简易方程二、几何小实践、可能性），按同一套结构：每个概念一份 `src/data/.../concept-N-*.ts`、需要新交互形式时加一个 `src/widgets/*.tsx` 并在 `Widget.tsx` 加 case；并且届时单独出一份"薄弱点修补穿插"设计，把背景说明书 §4 剩下的 4 个薄弱点（运算定律逆用、分数意义、几何公式、单位换算）安排进对应单元的练习里。

---

## 附：执行顺序速查

```
M1（做完停下来给家长看）：
  1 脚手架 → 2 样式 → 3 类型 → 4 判题 → 5 进度存储
  → 6 MoneyLedger → 7 Widget派发器 → 8 概念1数据+课程骨架
  → 9 ExerciseItem → 10 ExerciseSection → 11 ExplainSection
  → 12 Scenario/Demo/Reflection → 13 ConceptPage → 14 Sidebar → 15 ProgressBar
  → 16 App总装 → 17 部署 + M1验收
M2：
  18 Thermometer → 19 ElevatorFloors → 20 NumberLine → 21 ScenarioCards
  → 22 概念2 → 23 概念3 → 24 概念4 → 25 概念5 → 26 整单元走查+验收
```
