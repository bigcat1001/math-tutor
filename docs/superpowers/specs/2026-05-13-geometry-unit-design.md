# 单元二:几何小实践(面积)— 设计方案

> **文档用途**:沪教版五上第二个交付单元的设计。配合视觉层(Style A、widget 顺滑过渡)以及多单元切换 UI。
> **上游**:
> - `docs/数学提前学交互工具_设计方案.md` — 项目原始设计
> - `docs/superpowers/plans/2026-05-13-math-tutor-pilot.md` — 单元一(正负数初步)实施
> - `docs/superpowers/specs/2026-05-13-visuals-pass-design.md` — 视觉层风格 A 规范
> **版本**:v1 | 2026-05-13

---

## 0. 触发 & 范围

2026-05-13 家长看完单元一(含视觉层)后说"做下一个单元",经 brainstorm 选定**几何小实践**;再补一句"全部做完",即从这单元开始一路做到沪教版五上单元收齐。本 spec 只覆盖**几何小实践这一个单元**(其它单元每个出独立 spec)。

跟正负数单元一样的硬约束(沿用 §背景说明书 + 风格 A,不再重复)。

**这单元的特殊定位**:
- 直接打孩子背景书 §4 点名的两个薄弱点 — "**几何公式混淆**"(周长 vs 面积、邻边当高)和 "**单位换算**"(m² 与 cm² 进率)。
- 视觉冲击最强的一个单元 — "割补法"动画在 SVG 上能讲得比纸质教辅好。
- 是项目里第二个单元,**触发一个一次性的架构改动**:App 加多单元切换 UI。

---

## 1. 五个概念

| # | 概念 | 学完要会(goal) | 主交互演示 |
|---|------|---------------|-----------|
| 1 | **平行四边形的面积** | 平行四边形面积 = 底 × **高**(与底垂直的那条高,不是邻边);理解是因为沿高剪一刀、把右边三角形挪到左边就拼成等积长方形 | `ShapeMorph` kind=`parallelogramToRect`,▶ 播放裁开 + 滑动,~800ms |
| 2 | **三角形的面积** | 三角形面积 = 底 × 高 **÷ 2**;理解是因为两个相同的三角形能拼成一个平行四边形(共用底和高) | `ShapeMorph` kind=`triangleDoubled`,旋转 180° 的副本从右上滑入拼成平行四边形 |
| 3 | **梯形的面积** | 梯形面积 = (上底 + 下底) × 高 **÷ 2**;理解是因为两个相同的梯形也能拼成一个平行四边形(底 = 上底+下底) | `ShapeMorph` kind=`trapezoidDoubled`,同上 |
| 4 | **面积单位换算** | 1 m² = **10 000** cm²、1 公顷 = 10 000 m²、1 km² = 100 公顷;核心:**边长 ×10 → 面积 ×100**(二维直觉) | `AreaUnitGrid`:点"放大看里面",从 1 个大方格(1m × 1m)过渡到 100×100 个小方格的密网格,旁边数字同步;再点"再放大"切到 m² → 公顷 |
| 5 | **综合应用(选公式 + 算面积)** | 看到生活图形(地砖、菜地、田字格本、上海弄堂),会选对公式 + 套数字 + 避陷阱(把周长当面积、邻边当高、忘除以 2) | 复用 **ScenarioCards**,每张卡是一个带图情境(小 SVG 图形 + 给定尺寸 + 选公式 + 填面积) |

每概念按原"五段式"结构(scenario / explain / demo / exercises ×8 / reflect)生产。

---

## 2. 新增 widget(2 个)

### 2.1 `ShapeMorph`

参数化 SVG 动画 widget,3 种模式共用。

```ts
{ kind: 'shapeMorph';
  mode: 'parallelogramToRect' | 'triangleDoubled' | 'trapezoidDoubled';
  base: number;            // 底(像素或单位长度,用于 SVG)
  height: number;          // 高(对应)
  topBase?: number;        // 仅梯形:上底
  slant?: number;          // 仅平行四边形 / 梯形:右上方倾斜偏移
  labelBase?: string;      // 底的标注(如 "5 cm")
  labelHeight?: string;    // 高的标注(如 "3 cm")
  labelTopBase?: string;   // 上底标注
}
```

行为:
- 渲染一个 SVG 画布(viewBox ≈ `0 0 360 220`),先画出**原始形状**,标"底"和"高"(虚线 + 长度文字)。
- 一个 ▶ "看怎么变" 按钮 + ⟲ "重新放一遍" 按钮。
- 点 ▶ 触发一个 CSS keyframes 序列(~800-1000ms):
  - parallelogramToRect:右侧三角形(SVG `<polygon>`)`transform: translateX(-base*α)` 滑到左侧,与左侧裁切口拼合;最终显示为长方形 + 公式 "底 × 高 = X"。
  - triangleDoubled:一个 180° 旋转的副本(初始 `opacity:0, translateX/Y` 偏移)从右上方淡入 + 平移到位,拼成平行四边形;最终公式 "底 × 高 ÷ 2 = X"。
  - trapezoidDoubled:类似,180° 旋转副本 + 拼合;最终公式 "(上底+下底) × 高 ÷ 2 = X"。
- 点 ⟲ 重置回原始形状。
- 测试在 jsdom 里只能验"按钮存在、点了之后某个 `data-state` 切了"——动画时间线不测。

视觉:风格 A,主图形用 `var(--accent)` 浅填充 + 深描边;副本用 `var(--warn)` 浅填充 + 深描边以示区分;裁切线用虚线 `var(--muted)`。

### 2.2 `AreaUnitGrid`

展示"边长换算 vs 面积换算"的二维直觉。

```ts
{ kind: 'areaUnitGrid';
  start: { sideLabel: string;  sideValue: number;  unit: string;  areaLabel: string };
  // 例 1:  { sideLabel:'1 m',  sideValue:1,  unit:'m',  areaLabel:'1 m²' }
  end:   { sideLabel: string;  sideValue: number;  unit: string;  areaLabel: string; gridCount: number };
  // 例 1:  { sideLabel:'100 cm', sideValue:100, unit:'cm', areaLabel:'10 000 cm²', gridCount:10 }
  // gridCount = 一边画几个小格(渲染 gridCount×gridCount 网格;真实想表达 100×100 但渲染只画 10×10 避免太密;旁边数字用真实数,标"实际是 100×100=10 000")
}
```

行为:
- 默认显示 1 个大方格(SVG `<rect>` + 中心标 `1 m² (1m × 1m)`)。
- 一个"放大看里面"按钮 → 切到"细密网格"视图,grid lines 平滑出现(`stroke-dashoffset` 或 `opacity` keyframes),中心文字改成 `10 000 cm² (100 × 100 个 1 cm²)`。
- 一个 ⟲ "缩回去"按钮。
- 不做继续放大到平方千米 / 公顷 — 同一个 widget 只演 1 m²↔cm² 这一对;公顷和 km² 在 explain 文字里讲。

视觉:风格 A,grid lines 用 `var(--line)`,大边框 `var(--accent)`,数字用 `var(--ink)`。

---

## 3. 多单元切换 UI(一次性架构改动)

当前 `App.tsx` 只渲染 `course.units[0]`。要展示第二个单元,需要加单元选择。

**方案**(从 brainstorm 选项 a):**顶部 unit tab 栏**。

布局变化(自上而下):
1. `ProgressBar`(已有,显示当前单元的进度)
2. **新增 `UnitTabs`**:一行水平按钮,每个 unit 一个 tab,当前 tab 高亮
3. `app-body`(已有):左侧 Sidebar(当前单元的概念列表)+ 右侧 ConceptPage

实现要点:
- `App` 新增 `selectedUnitId` 状态(默认 `course.units[0].id`)
- `currentUnit = course.units.find(u => u.id === selectedUnitId)`(找不到回退第一个)
- `conceptsInPilot` 重命名为 `conceptsInCurrentUnit`(或类似),所有引用替换
- Hash 路由:目前是 `#/concept-id`,扩成 `#/unit-id/concept-id`(向后兼容旧 hash:如果只有 1 段就当作第一个单元的 concept-id)
- 切单元时:把当前单元的 concept id 记下来(本地 state per-unit),切回来恢复;或直接重置到该单元的第一个概念。**前者**更友好,**后者**简单 — 选**后者**(YAGNI)
- 单元切换的 tab UI:小一点,放在 ProgressBar 下方,样式跟现有按钮一致

**测试**:`App.test.tsx` 扩 1-2 个测试 — 单元 tab 数 = 单元数;点第二个 tab → 侧栏标题变成第二个单元的标题(或第二个单元第一个概念标题出现)。

---

## 4. 每概念的具体配置(数据层概要,详细 stem 由 plan 阶段拍)

### 概念 1:平行四边形的面积(`parallelogram-area`)

- **scenario**:上海地铁站门口的指示牌、地砖、操场跑道 — 哪些是"长方形面积"问题?哪些是"平行四边形面积"问题?今天先来搞清楚:一个**斜着的**四边形(平行四边形),面积怎么算?
- **explain**(p / callout / table / p):
  1. (p) 平行四边形不是长方形,但很像 — 两组对边平行。
  2. (callout) **关键陷阱预防**:面积 ≠ 底 × 邻边!底要乘的是与它**垂直**的那条**高**。
  3. (table) 表格:正方形/长方形/平行四边形 vs 公式 vs 关键
  4. (p) 为什么是底 × 高?下面这个动画看完就知道了 — 把右边的三角形剪下来挪到左边,平行四边形就变成了等积的长方形,长方形的长 = 平行四边形的底,长方形的宽 = 平行四边形的高。
- **demo widget**:`ShapeMorph` mode `parallelogramToRect`,base=160, height=80, slant=40, labels="底 = 5 cm" / "高 = 3 cm"
- **8 道练习**(6 base + 2 plus):
  - q1 (base, choice) 平行四边形面积公式 → 底×高
  - q2 (base, fill) 底=6,高=4,面积=? → 24
  - q3 (base, **trap, choice**) 底=5、邻边=3、高=2 → 面积? **A) 15 B) 10 ✓ C) 30 D) 6** — 邻边陷阱;explain 强调"高必须与底垂直"
  - q4 (base, fill) 已知面积=48、底=8,求高 → 6
  - q5 (base, truefalse) "平行四边形的面积总是比同底同高的长方形大" → false(相等)
  - q6 (base, choice) 哪个图形面积 = 底×高?(平行四边形/三角形/梯形/圆) → 平行四边形
  - q7 (plus, **trap, choice**) 周长 = 16cm 的正方形,面积是? **A) 16 ✓ B) 8 C) 32 D) 4** — 周长/面积陷阱;数字巧合但口径不同;explain 拆步骤:边长 4 → 面积 16
  - q8 (plus, fill) 一块平行四边形菜地,底 12 m、高 8 m。一袋肥料够给 10 m² 用,这块地要几袋? → ceil(96/10) = 10 袋

### 概念 2:三角形的面积(`triangle-area`)

- **scenario**:折一张正方形纸,沿对角线对折剪开,得到两个三角形 — 这两个三角形面积加起来正好是正方形面积。所以每个三角形面积是正方形的一半。这个一半是哪儿来的?
- **explain**:
  1. (p) 三角形面积 = 底 × 高 ÷ 2。先记公式,再讲为什么。
  2. (p) 把同一个三角形复制一份,旋转 180° 拼上去,正好是一个平行四边形(底相同、高相同)。
  3. (callout) **关键陷阱预防**:**别忘了 ÷ 2**!三角形和平行四边形差一个"÷2"。
  4. (table) 公式对比:平行四边形 = 底×高 / 三角形 = 底×高÷2
- **demo widget**:`ShapeMorph` mode `triangleDoubled`,base=120, height=80, labels
- **8 道练习**:
  - q1 (base, choice) 三角形面积公式 → 底×高÷2
  - q2 (base, fill) 底=8、高=5 → 20(算 40 错;÷2)
  - q3 (base, **trap, choice**) "三角形面积 = 底 × 高" 对吗? → 错 — 忘了 ÷2
  - q4 (base, fill) 等腰直角三角形两直角边都是 6,面积? → 18
  - q5 (base, choice) 与平行四边形(底×高=24)同底同高的三角形,面积? → 12
  - q6 (base, truefalse) 三角形不同的边作底,算出来的面积都一样 → true(只要配对的高对) — 这一题是"高"概念的强化
  - q7 (plus, choice, **trap**) 直角三角形两直角边 3 和 4,斜边 5。面积 = ? **A) 6 ✓ B) 7.5 C) 10 D) 12** — 用斜边当底就要用斜边上的高;最简单是用直角边互为底高 → 3×4÷2=6
  - q8 (plus, fill) 三角形红领巾,底 100 cm、高 33 cm,面积? → 1650 cm²

### 概念 3:梯形的面积(`trapezoid-area`)

- **scenario**:上海弄堂里的弄堂口、滑滑梯、河堤剖面 — 这些都是"上下两条平行、左右不平行"的形状,叫梯形。它的面积怎么算?
- **explain**:
  1. (p) 梯形有 "上底"、"下底"、"高"。上底下底是两条平行边,高是它们之间的距离。
  2. (p) 面积 = (上底 + 下底) × 高 ÷ 2。
  3. (callout) **理解**:两个完全相同的梯形拼起来,正好是一个平行四边形 — 平行四边形的底 = 上底+下底,高就是梯形的高。所以一个梯形是它的一半。
  4. (table) 已学三个公式合集:平行四边形/三角形/梯形 各自的公式 + 关键
- **demo widget**:`ShapeMorph` mode `trapezoidDoubled`,topBase=80, base=140, height=80
- **8 道练习**:
  - q1 (base, choice) 梯形面积公式 → (上底+下底)×高÷2
  - q2 (base, fill) 上底=4、下底=6、高=5 → 25
  - q3 (base, fill) 一个等腰梯形,上底=10、下底=20、高=8 → 120
  - q4 (base, truefalse) "如果上底等于下底,梯形就变成平行四边形" → true(上底=下底 → 两组对边都平行)
  - q5 (base, choice, **trap**) 求"梯形面积",题里只给了上底 5、下底 8、**两腰长 4 和 5**。能直接算吗? → 不能,缺"高"
  - q6 (base, fill) 上底+下底=18、高=4 → 36
  - q7 (plus, fill) 上海某弄堂入口呈梯形,上底 2 m、下底 3 m、纵深 5 m。地面铺地砖一平米 80 元,铺完要多少钱? → 面积=(2+3)×5÷2=12.5 m²,12.5×80=1000 元
  - q8 (plus, choice, **trap**) 已知梯形面积 30、上底 4、下底 6。高是多少? → A) 3 B) **6 ✓** C) 12 D) 30 — 反向解:(4+6)×h÷2=30 → 10h=60 → h=6

### 概念 4:面积单位换算(`area-units`)

- **scenario**:奶奶问 "上海人均住房面积 30 平方米,合多少平方厘米?"— 30 × 100?(不对!)。一个一个搞清楚单位换算的"二维"特性。
- **explain**:
  1. (p) 边长单位:1 m = 100 cm(一维,×100)。**面积单位**:1 m² = ?
  2. (callout) **关键陷阱预防**:1 m² ≠ 100 cm²!而是 **10 000 cm²**。因为边长 ×100,面积是边长×边长,所以 ×100×100 = ×10 000。
  3. (p) 类似地:1 公顷 = 10 000 m²(边长 100 m 的方块);1 km² = 1 000 000 m² = 100 公顷
  4. (table) 长度单位换算 vs 面积单位换算 — 同一个边长比 → 面积比平方
- **demo widget**:`AreaUnitGrid`,start={1m, 1m², 1 个大格},end={100cm, 10000cm², 10×10 渲染表示 100×100}
- **8 道练习**:
  - q1 (base, fill) 1 m² = ___ cm² → 10000
  - q2 (base, choice) "1 m² = 100 cm²"对吗? → 错(常见错)
  - q3 (base, fill) 1 公顷 = ___ m² → 10000
  - q4 (base, fill) 50 000 cm² = ___ m² → 5
  - q5 (base, truefalse) "一个学校占地 30 亩,可能等于 2 公顷左右"(1 公顷 ≈ 15 亩) → true(近似 1 公顷 ≈ 15 亩)
  - q6 (base, fill) 一个客厅 24 m²,合 ___ cm² → 240000
  - q7 (plus, choice, **trap**) 把 3 m² 换算成 cm²。**A) 300 B) 3000 C) 30000 D) 30000 ✗ 应是 30 000 → 30000 ✓** — 别只乘 100
  - q8 (plus, fill) 一块矩形菜地 长 50 m、宽 20 m,合多少公顷? → 1000 m² = 0.1 公顷

### 概念 5:综合应用(选公式 + 算面积)(`area-apply`)

- **scenario**:今天把前面 4 节学的合起来用。给你看一组生活里的形状(地砖、田字格本封面、菜地、上海弄堂、红领巾、小区里的三角花圃),你要 ① 认出是什么图形,② 用对公式,③ 套数字算出来,还要 ④ 不掉进陷阱。
- **explain**:
  1. (p) 三步法:**先看形状选公式 → 再确认尺寸找对(底/高/上底/下底) → 最后算 + 写单位**。
  2. (table) 形状识别速查:四个直角 → 长方形;对边平行(整体倾斜) → 平行四边形;三个角 → 三角形;一对平行一对不平行 → 梯形
  3. (callout) **三大陷阱回顾**:① 邻边不是高 ② 三角形/梯形要 ÷2 ③ 平方单位换算要 ×100 不是 ×10
- **demo widget**:复用 **ScenarioCards**,6-8 张情境卡(每张:小 SVG 图形 + 给定尺寸,孩子填面积值 + 单位)
  - 例:"地砖 边长 30 cm" → 900 cm²
  - "田字格本封面 25cm × 18cm" → 450 cm²
  - "小区菜地 平行四边形 底 8m、高 5m" → 40 m²
  - "红领巾 三角形 底 100cm、高 33cm" → 1650 cm²
  - "弄堂口梯形 上底 2m、下底 3m、纵深 5m" → 12.5 m²
- **8 道练习**:6 道单一形状(每形状轮一遍),2 道综合(组合图形 / 阴影面积 / 单位换算嵌进来)
  - q1-6 各覆盖正方形/长方形/平行四边形/三角形/梯形/单位换算
  - q7 (plus) 组合图形:一个长方形 + 一个三角形 — 求总面积
  - q8 (plus, **trap**) 一张照片 长 12 cm、宽 8 cm,放在 1m² 的相册里,这张照片占相册多少?(面积比) → 96 cm² / 10000 cm² → 0.96%(常见错:用长度比)

---

## 5. 不做什么(YAGNI)

- 不做圆的面积(沪教版圆在下学期或六年级)
- 不做不规则图形(数方格估算)— 教材有,但试水阶段砍掉
- 不做"组合图形拆分练习"成单独 widget — 出现在概念 5 的练习题里就够
- 不引动画库,SVG keyframes 自己写
- 不动现有 widget(MoneyLedger/Thermometer/NumberLine/ElevatorFloors/ScenarioCards)的代码,只新增 2 个
- 不重写 ExplainBlock 类型 — 几何这单元的 `explain` 段主要用 p/callout/table,视觉重头在 demo widget 里。如果实现过程中觉得某概念需要新的 figure 类型,可以临时追加,但 spec 不预承诺。

---

## 6. 测试 & 验收

- 2 个新 widget 各 2-3 个测试(渲染、▶ 点击切换状态、最终态);widget 派发器 `Widget.tsx` 加 2 个 case + 测试
- 5 个概念数据通过 tsc + 现有 ExplainSection 渲染即可,不加新组件测试
- `App.test.tsx` 扩展:多单元切换、tab 渲染、点切换后内容变
- 新增 ~8-10 个测试,目标 ~85
- `npm run test:ci` + `npm run build` 全绿、干净
- 全单元肉眼走查:5 概念都能切到、demo 都能玩、动画都顺、练习能答能判、刷新进度不丢
- 进度存储:每个 concept 用自己的 id key,所以新单元自动 work,不需要改 `progress.ts`

---

## 7. 工作量预估

约 **14 个任务**:
1. unit-geometry 目录骨架 + 加入 `course.units`(此时 App 还只渲染第一个单元)
2. App 多单元切换 UI(UnitTabs 组件 + selectedUnitId state + 路由扩展 + 测试)
3. ShapeMorph widget 三种模式(TDD)
4. ShapeMorph 接入 Widget 派发器
5. AreaUnitGrid widget(TDD)
6. AreaUnitGrid 接入派发器
7. 概念 1 数据(平行四边形)
8. 概念 2 数据(三角形)
9. 概念 3 数据(梯形)
10. 概念 4 数据(单位换算)
11. 概念 5 数据(综合)
12. WidgetSpec 联合扩 2 个 kind(实际在任务 3 或 5 时一并改 types,但单列以便追踪)
13. 整单元走查 + 验收
14. (可选)修一两个小 polish

下一步:写 plan(`docs/superpowers/plans/2026-05-13-geometry-unit.md`)然后 subagent-driven 跑完。
