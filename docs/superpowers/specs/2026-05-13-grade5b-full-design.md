# 沪教版五年级下册 全单元 — 设计方案

> **触发**:家长更新「沪教版五下与初中数学全阶段学习计划」(`docs/沪教版五下与初中数学全阶段学习计划_Claude执行稿.md`),指令"初中前的都做,增加每个概念的动画个数"。
> **范围**:五下全 6 单元,在已建成的 5上 React 交互工具上扩展。
> **版本**:v1 | 2026-05-13

## 0. 关键决定

| 项 | 决定 | 理由 |
|---|---|---|
| 范围 | 五下全 6 单元(包括跟 5上 重叠的 2、3) | 家长明确要 2 和 3 也做,但内容深度跟 5上 不同(5上 = 入门;5下 = 进阶/应用) |
| 每概念动画 | 主 demo widget(1 个,更复杂)+ explain 段穿插 2-3 个**带 ▶ 播放的 inline figure** | 上轮"动画"主要在 widget 上,explain 里的插图大多静态。这轮把 explain 也"活"起来 |
| 数学史小漫画 | 每个单元至少 1 个,重点概念直接插入 explain 段 | 让孩子知道这个数学曾经解决过什么真实问题,不是只会做题 |
| 不做 | 不回顾升级 5上 figure(只对 5下 新插入的 figure 用新"playable"机制) | 避免大规模回炉;5上 已交付 |
| Markdown 文档 | 跳过(执行稿 §5 列的 markdown 产出) | 现有的 concept 数据 + explain blocks 已经是结构化"教案",再写 markdown 是重复劳动 |

## 1. 六个单元

| # | 五下单元 | 跟 5上 的关系 | 新内容焦点 | 概念数 |
|---|---|---|---|---|
| 1 | **复习与提高** | 衔接 — 小数四则混合 / 自然数(因数倍数)/ 面积估测 | 因数与倍数(全新);小数巧算(逆用运算定律深化) | 4 |
| 2 | **正数和负数(进阶)** | 5上"正负数初步"的深化 | 绝对值雏形(到 0 距离)、正负数加减情境、更大数轴 | 4 |
| 3 | **简易方程(二)— 列方程解应用** | 5上"简易方程"概念 5 的深化 | 行程问题、工程问题、几何应用 用方程 | 4 |
| 4 | **几何小实践 — 体积/表面积/容积** | 全新(5上 只做面积) | 长方体认识、表面积、体积、容积、单位换算、组合体 | 5 |
| 5 | **问题解决** | 综合 | 行程深入、表面积变化、体积重量、可能情况个数 | 4 |
| 6 | **总复习** | 综合复习 | 数运算 / 方程代数 / 图形几何 / 统计概率 4 大块 | 2 |

**总计 23 概念**(跟 5上 的 23 个差不多)。

## 2. 新增 widget(4 个)

### 2.1 `Cuboid3D` — 立方体/长方体 3D 可视化

```ts
{ kind: 'cuboid3D';
  length: number; width: number; height: number;
  unit?: string;                  // 'cm' / 'm'
  showUnitCubes?: boolean;        // 是否分割成单位方块
  showFormula?: boolean;          // 是否显示 V=l×w×h
}
```

行为:
- Isometric 视角的 3D 长方体(用 2D SVG 模拟 — 三个面平行四边形拼合)
- 可旋转(拖动改变视角,或简化版只有 1 个固定视角)
- 按"展示单位方块"动画:把整个体分割成 L×W×H 个小立方体,逐层填充
- 显示公式:`V = ${l} × ${w} × ${h} = ${l*w*h} ${unit}³`
- ▶ "看怎么数"按钮:一层一层堆方块

### 2.2 `BoxNet` — 长方体展开图

```ts
{ kind: 'boxNet';
  length: number; width: number; height: number;
  unit?: string;
}
```

行为:
- 显示一个十字形展开图(6 个面布局),每个面标尺寸 + 面积
- ▶ "折起来" → 展开图缓慢折叠成 3D 长方体(2.5D 动画)
- ⟲ "摊开"反向
- 计算并显示表面积 = 6 个面面积之和

### 2.3 `VolumeFill` — 容器注水/堆方块填充

```ts
{ kind: 'volumeFill';
  container: { length: number; width: number; height: number };
  fillType: 'water' | 'cubes';
  unit?: string;
}
```

行为:
- 显示一个透明的长方体容器(2D 侧视图)
- ▶ "注满" → 水(蓝色) 或 单位方块从底部缓慢填满
- 显示当前体积 = 注满高度 × 底面积
- 用于"容积 = 体积"概念

### 2.4 `JourneyAnimator` — 行程问题动画

```ts
{ kind: 'journeyAnimator';
  mode: 'meeting' | 'chasing' | 'oneWay';
  carA: { name: string; startX: number; speed: number; direction: 1 | -1 };
  carB?: { name: string; startX: number; speed: number; direction: 1 | -1 };
  durationSec: number;     // 总时长(秒)
  trackLength: number;     // 数轴长度
  unit?: string;
}
```

行为:
- 一条水平数轴(类似 NumberLine),两辆小车(SVG 矩形 + 标签)
- ▶ "播放" → 小车按 speed × direction 逐秒移动;时间标在数轴上方
- 相遇/追上的瞬间高亮 + 暂停
- 显示当前距离公式("已过 t 秒,A 在位置 X,B 在位置 Y,距离 = |X-Y|")
- ⟲ 重头

## 3. 新增 figure 类型(2 个,自带 ▶ 播放)

### 3.1 `cubeStacking` (in ExplainBlock)

```ts
| { type: 'cubeStacking';
    rows: number; cols: number; layers: number;
    unit: string;
    label?: string;
  }
```

- 2D-iso 单位方块逐个堆叠(▶ 按钮触发)
- 显示 "${rows} × ${cols} × ${layers} = ${rows*cols*layers} 个单位方块"
- 用于讲"体积是怎么数出来的"

### 3.2 `unitConversion3D` (in ExplainBlock)

```ts
| { type: 'unitConversion3D';
    bigSide: number; bigUnit: string;
    smallSide: number; smallUnit: string;
    label?: string;
  }
```

- 类似 AreaUnitGrid 但 3D — 显示 1 m³ 内含 100×100×100 = 10⁶ 个 1 cm³
- ▶ 触发"放大看里面"
- 用于讲"1 m³ = 1 000 000 cm³"

### 3.3 `historyComic` (in ExplainBlock)

```ts
| { type: 'historyComic';
    title: string;
    time: string;
    problem: string;
    mathIdea: string;
    panels: { caption: string; speech: string; scene: string }[];
  }
```

- 固定 3 格漫画:真实问题 → 数学想法 → 今天怎么用。
- 五下主题从 `docs/数学史故事漫画模块_五上到初中全阶段规划.md` 第 4 节选取。
- 插图优先 SVG/组件生成,不引用不明版权图片。

## 4. 现有 figure 的"playable"升级

每个 inline figure(directionPair / thermometerMini / numberLineMini / altitudeMini)**仅当 5下 新插入时**接受可选 `autoPlay?: boolean | 'onView'` 字段,或者一个 `playable?: true` 字段加 ▶ 按钮。

实现思路:在 figure 组件内部加一个 `useState<phase>` + CSS keyframes;有 `playable` 字段时显示一个小 ▶ 按钮触发动画(SVG 元素 stroke-dashoffset / opacity / translate 等)。

**只在 5下 概念里用** — 5上 现有数据保持不变。

## 5. 工作量估计

- spec + plan(本任务)
- 类型扩展(WidgetSpec + ExplainBlock + 现有 figure playable)= 1 task
- 4 新 widget + 4 派发器接入 = 8 tasks
- 2 新 figure + ExplainSection 派发 = 3 tasks
- 6 unit skeleton + 加入 course = 1 task(批量)
- 23 concept 数据 = 23 tasks
- 终审 + polish = 1-2 tasks

**总计 ~38 tasks**。subagent-driven 执行,跟之前 4 个单元节奏一致。

## 6. 不做什么(YAGNI)

- 不引动画库(framer-motion 等)— CSS keyframes + React state 够用
- 不做真 3D(Three.js)— SVG 模拟 isometric 即可
- 不做 markdown 产出(执行稿 §5 列的总纲/课时计划等)— 现有 React 数据即结构化教案
- 不做"复习与提高"的彻底复习(只挑 4 个 5上 没专门讲过的点)
- 不升级 5上 现有 figure(只在 5下 用新机制)
- 不做初中(执行稿 §6 起 — 远期框架)

## 7. 验收

- 6 个 五下 unit 都在 UnitTabs 出现,5下 排在 5上 后面
- 每概念 ≥ 2 个动画元素(1 demo widget + ≥1 inline animated figure)
- 每个单元 ≥ 1 个数学史小漫画;五下 6 单元都必须覆盖
- 全套测试通过(目标 ~190-200);build 干净
- 沪教版 §4 薄弱点持续覆盖:运算定律逆用(单元 1)、几何公式混淆(单元 4)、单位换算(单元 4 - 体积)、应用题审题(单元 3、5)、分数(单元 6 复习)、证明意识(单元 4 中提及但不做正式证明)

下一步:写 plan,subagent-driven 跑完。
