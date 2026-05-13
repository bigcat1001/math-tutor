# 视觉层:给「正负数初步」单元加插图 + widget 顺滑动画 — 设计方案

> **文档用途**:给当前已建成的「正负数初步」5 概念交互单元加上视觉层(讲解段里的 SVG 插图 + widget 数值/状态变化时的顺滑过渡动画),让讲解不再"单调"。
> **上游文档**:
> - `docs/数学提前学交互工具_设计方案.md` — 项目原始设计
> - `docs/superpowers/plans/2026-05-13-math-tutor-pilot.md` — M1/M2 实施计划(已完成)
> **版本**:v1 | 2026-05-13

---

## 0. 触发与决定

2026-05-13 家长试用了 M2 交付的完整单元(5 概念 + 5 个交互组件),反馈"内容质量 OK,但讲解段太单调,要直观,要插图,要动画(尤其数轴)"。Brainstorm 之后定下:

| 决定 | 选择 | 含义 |
|------|------|------|
| 视觉风格 | **A:简洁克制** | 细线、淡色、用现有 `--accent`(绿)/`--warn`(红)/`--muted` 主题色;不喧宾夺主;跟数学教辅而不是绘本一类 |
| 插图覆盖面 | **适中** | 每个概念 1–2 处,加在讲解里最该看的那一段旁;不是每段都配图 |
| 动画深度 | **只做顺滑过渡** | 5 个 widget 在状态变化时平滑过渡(不引动画库,不做"剧情自动播放") |

**总体定位:增量层。** 不动现有的交互逻辑、判题、进度存储、hash 路由、部署。只在讲解段插入新的 `ExplainBlock` 变体,在 widget 里加少量 CSS / 一处局部重构。

---

## 1. 插图清单 — 共 6 张

风格统一 Style A:纯内联 SVG、`max-width ≈ 360px`、用主题色变量、文字用 `<text>` 而不是图片(便于复制/搜索/屏幕阅读器)。

| # | 概念 | 插入位置 | 名字 | 画什么 |
|---|------|----------|------|--------|
| 1 | **1 为什么要有负数** | 第一个 `p` 段后 | `directionPair` | 中心"原来的钱(0)",左侧反向箭头"← 取出(出钱)",右侧正向箭头"存入(进钱) →"。把"成对相反"具象成图。 |
| 2 | **2 正负数的读写** | callout 旁(0 是分界线那段) | `thermometerMini` | 小竖管,中部一条粗黑 0℃ 分界线;上方区域淡绿("零上 / 正数"),下方区域淡红("零下 / 负数");0 标"既不正也不负"。 |
| 3 | **3 数轴上的正负数** | 第一个 `p` 段后(三要素那段) | `numberLineMini` — 三要素模式 | 一根带双向箭头的轴,标 ✓ 原点(0) ✓ 正方向(→) ✓ 一格 = 单位长度(两个相邻刻度间标"一格")。 |
| 4 | **3 数轴上的正负数** | callout 后(对称那段) | `numberLineMini` — 对称模式 | −4..4 数轴;−3(红)和 +3(绿)两点对称分布;上方两段虚线弧标"3 格 / 3 格",直观对称。 |
| 5 | **4 比较大小** | callout 旁(−5 ＜ −3 那段) | `numberLineMini` — 比较模式 | −6..0 小数轴;−5(红)和 −3(红)两点;左端标"← 更小",右端标"更大 →";让"−5 在 −3 左边"一目了然。 |
| 6 | **5 用正负数表示生活中的量** | 两步法的 `p` 段后 | `altitudeMini` | 水平海平面 = 0;上方一座山尖标"+8848 珠峰",下方一个 V 形盆地标"−155 吐鲁番"。"上算正、下算负"具象化。 |

3 个变体共用 `numberLineMini` 一个参数化组件;另外 3 个变体各自有专属组件。**共 4 个新组件文件**。

---

## 2. 动画清单 — 5 个 widget,都用 CSS

不引动画库。一个 widget 一种过渡:

| # | Widget | 现状 | 加什么 | 实现 |
|---|--------|------|-------|------|
| 1 | **MoneyLedger 记账本** | 余额数字瞬间从旧值跳到新值 | 数字 ~400ms 缓动滚到新值(count-up);余额变负时 `negative` 类切换附带颜色过渡 | 一个小 hook `useAnimatedNumber(target, durationMs)` 用 `requestAnimationFrame` 缓动;CSS `transition: color 300ms` |
| 2 | **Thermometer 温度计** | 水银柱高度瞬间变化 | 高度 ~300ms ease-out | `.mercury` 加 `transition: height 300ms ease-out`(一行 CSS) |
| 3 | **ElevatorFloors 电梯楼层** | 当前楼层按钮显示 🛗 | 🛗 作为独立"电梯小车"在 `.shaft` 内根据当前楼层平滑滑动 ~400ms | 局部重构:从按钮文字里抠出 🛗,加一个 `.elevator-car` 绝对定位元素,`top` 由 `floors.indexOf(floor)` 计算,加 `transition: top 400ms cubic-bezier(.4,.2,.2,1)` |
| 4 | **NumberLine 数轴** | 点的 `cx` 瞬间跳到新位置 | ~200ms ease-out 平滑滑动 | `<circle>` 加 `style={{ transition: 'cx 200ms ease-out' }}`(SVG `cx` 属性在 Chrome/Firefox/Safari 都支持 CSS transition) |
| 5 | **ScenarioCards 综合情境卡** | 翻页瞬间切换 | 旧卡左滑出(或直接消失) + 新卡从右滑入 ~250ms | 给当前卡 `<div className="card">` 上 `key={idx}`(强制重挂载) + CSS keyframes `slideInRight` |

电梯重构是 5 个里最大的一处改动(原来 🛗 在按钮文字里,要拆出来);其他 4 个都基本只是几行 CSS。

---

## 3. 代码模块组织

新增 + 改动:

```
src/lib/
  types.ts                       (改: ExplainBlock 联合加 4 个变体)
  useAnimatedNumber.ts           (新: count-up hook,~30 行)
src/components/
  ExplainSection.tsx             (改: switch 加 4 个 case 派发新 figure)
  figures/                       (新目录)
    DirectionPair.tsx            (新: 反方向对 SVG)
    ThermometerMini.tsx          (新: 温度计零度线 SVG)
    NumberLineMini.tsx           (新: 三种模式参数化的数轴 SVG)
    AltitudeMini.tsx             (新: 海拔剖面 SVG)
src/widgets/
  MoneyLedger.tsx                (改: 用 useAnimatedNumber 包余额数字)
  Thermometer.tsx                (改: 加 CSS transition)
  ElevatorFloors.tsx             (改: 抠 🛗 → 独立小车;CSS top transition)
  NumberLine.tsx                 (改: <circle> 加 cx transition)
  ScenarioCards.tsx              (改: 当前 .card 加 key + keyframes 入场)
src/data/unit-negatives/
  concept-1-why-negatives.ts     (改: explain 数组插入 directionPair)
  concept-2-read-write.ts        (改: explain 插入 thermometerMini)
  concept-3-number-line.ts       (改: explain 插入 2 个 numberLineMini)
  concept-4-compare.ts           (改: explain 插入 numberLineMini)
  concept-5-apply.ts             (改: explain 插入 altitudeMini)
src/styles.css                   (改: 加 .figure-* 类、过渡规则、.elevator-car 定位、.scenario-cards .card 入场动画 keyframes)
```

每个 figure 组件:纯展示、无状态、纯 SVG-生成的 React,30–80 行/文件。

---

## 4. 类型定义(`ExplainBlock` 加 4 个变体)

```ts
// 已有
| { type: 'p'; text: string }
| { type: 'callout'; text: string }
| { type: 'table'; headers: string[]; rows: string[][] }

// 新增
| { type: 'directionPair'; centerLabel: string; left: DirectionEnd; right: DirectionEnd }
| { type: 'thermometerMini'; min: number; max: number; aboveLabel?: string; belowLabel?: string; zeroNote?: string }
| { type: 'numberLineMini'; min: number; max: number; step?: number; marks: NumberLineMark[]; connectors?: { from: number; to: number; label?: string }[]; directionLabels?: { left?: string; right?: string }; showOriginRequirements?: boolean }
| { type: 'altitudeMini'; items: { value: number; label: string; shape: 'peak' | 'basin' | 'flat' }[]; seaLevelLabel?: string }

type DirectionEnd = { arrowText?: string; label: string; tone: 'pos' | 'neg' | 'neutral' };
type NumberLineMark = { value: number; label?: string; tone?: 'pos' | 'neg' | 'neutral' };
```

设计取舍:本来可以做成一个统一 `figure` block 用 `kind` 区分(像 `WidgetSpec`),但 4 种插图参数差异大、彼此独立、不会复用,**分成 4 个 type 变体更扁平、读起来更顺**(跟 `p` / `callout` / `table` 一致)。

---

## 5. 每张插图的具体配置(数据层)

**概念 1 — directionPair**:
```ts
{ type: 'directionPair',
  centerLabel: '原来的钱(0)',
  left:  { arrowText: '← 出', label: '取出 / 花掉',  tone: 'neg' },
  right: { arrowText: '进 →', label: '存入 / 收入',  tone: 'pos' } }
```

**概念 2 — thermometerMini**:
```ts
{ type: 'thermometerMini',
  min: -20, max: 40,
  aboveLabel: '零上(正数)',
  belowLabel: '零下(负数)',
  zeroNote: '0℃ — 既不正也不负,正好在分界上' }
```

**概念 3 第一处 — numberLineMini 三要素模式**:
```ts
{ type: 'numberLineMini',
  min: -3, max: 3,
  marks: [{ value: 0, label: '原点' }],
  directionLabels: { right: '正方向 →' },
  showOriginRequirements: true   // 渲染器画出"一格 = 单位长度"标记
}
```

**概念 3 第二处 — numberLineMini 对称模式**:
```ts
{ type: 'numberLineMini',
  min: -4, max: 4,
  marks: [
    { value: -3, tone: 'neg' },
    { value: 0 },
    { value: 3,  tone: 'pos' },
  ],
  connectors: [
    { from: 0, to: -3, label: '3 格' },
    { from: 0, to: 3,  label: '3 格' },
  ] }
```

**概念 4 — numberLineMini 比较模式**:
```ts
{ type: 'numberLineMini',
  min: -6, max: 0,
  marks: [
    { value: -5, tone: 'neg', label: '−5' },
    { value: -3, tone: 'neg', label: '−3' },
  ],
  directionLabels: { left: '← 更小', right: '更大 →' } }
```

**概念 5 — altitudeMini**:
```ts
{ type: 'altitudeMini',
  items: [
    { value:  8848, label: '珠穆朗玛峰',   shape: 'peak'  },
    { value:  -155, label: '吐鲁番盆地',   shape: 'basin' },
  ],
  seaLevelLabel: '海平面(0)' }
```

---

## 6. 测试策略

- 每个 figure 组件 1 个冒烟测试:给样本参数,渲染出来,断言关键 `<text>` 文字 / SVG 元素存在(`getByText`、`getByRole('img')`)。共 ~4 个测试。
- `ExplainSection.test.tsx` 扩展:加 4 个测试用例,确认 4 种新 `ExplainBlock` 变体都被正确派发渲染。
- `useAnimatedNumber.ts` 1 个测试:给目标值,等动画完后值就位(用 `vi.useFakeTimers()` 或者干脆同步收尾测最终态)。
- 5 个 widget 的现有测试**不动断言**,只保证新动画/重构不破坏它们:
  - MoneyLedger:余额最终显示值跟旧测试一致(动画完了之后);可以用 `act()` + `vi.runAllTimers()` 把动画时间快进。
  - Thermometer / NumberLine:只加 CSS,断言不变。
  - ElevatorFloors:重构后 🛗 不再在按钮文字里 — 不影响按钮 `aria-label`(已经基于 `floorLabel`);也不影响 `here` / `underground` 类。
  - ScenarioCards:`key={idx}` 重挂载和入场 keyframes 不影响 `getByText` / `getByRole` 断言。
- 不写动画时间线测试(jsdom 不能仿真 CSS transition,做了是反模式)。
- 目标:`npm run test:ci` 从当前 54 涨到 ~62–65,全绿;`npm run build` 干净(`noUnusedLocals` / `verbatimModuleSyntax` 等保持满足)。

---

## 7. 不做什么(YAGNI)

- ❌ 不引动画库(framer-motion、react-spring、anime.js 等)
- ❌ 不做"剧情自动播放"(自动从 +20 演到 -10 的余额、自动在数轴上走步骤的动画等)
- ❌ 不在标题旁加 emoji 装饰(风格 A 偏克制;以后想要再说)
- ❌ 不动主交互逻辑、不动判题、不动进度、不动 hash 路由、不动 GitHub Pages 部署
- ❌ 不重画 widget 的核心 SVG/DOM 结构(温度计还是 div+%,数轴还是 SVG,等等)
- ❌ 不引入"颜色主题切换"等更大变更

---

## 8. 验收

完工的判定:

1. ✅ 5 个概念的讲解段都至少多了 1 张新插图(概念 3 有 2 张,共 6 张),位置和内容跟 §1 的表一致。
2. ✅ 5 个 widget 在数值/状态变化时肉眼可见地平滑过渡(~200–400ms 范围)。
3. ✅ `npm run test:ci` 通过(从 54 涨到 ~62–65,新加的 figure 冒烟 + ExplainSection 派发 + useAnimatedNumber 测试都过)。
4. ✅ `npm run build` 干净:无 TS 错误、`noUnusedLocals`/`noUnusedParameters`/`verbatimModuleSyntax` 全部满足。
5. ✅ iPad Safari 上手指点击:电梯 🛗 可见平滑滑动;数轴点拖到目标平滑;温度计水银滑动;记账本余额滚动;情境卡翻页滑入。
6. ✅ 整体视觉协调:插图都符合 Style A(细线、淡色、用主题色),无版面拥挤(单插图 ≤ 360px 宽)。
7. ✅ 跟之前的 35 个 commit 不冲突,继续在 `main` 上线性追加。

---

## 9. 下一步

按 writing-plans 流程出实现计划,~10 个左右任务。预期顺序:类型加变体 → 4 个 figure 组件 + 测试 → ExplainSection 派发 → useAnimatedNumber hook → 5 个 widget 动画(电梯放最后,改动最大) → 5 个概念数据插入 → 走查 + 验收。
