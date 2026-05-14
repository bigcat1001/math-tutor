# 初中物理模块(沪教版 八上→九下)— 实现计划

> REQUIRED SUB-SKILL: superpowers:subagent-driven-development。
> **用户全权委托:不需要批准,一直执行下去。本地完成,不要 push。**

**Goal:** 在现有数学项目基础上,加一个初中物理模块,覆盖沪教版 4 学期(八上→九下)~24 unit ~96 concept。趣味化(角色 SVG + 表情 emoji + 实验模拟 widget)。

**Architecture:**
- 顶部加 SubjectTabs(📚 数学 / ⚡ 物理)
- 路由 `#/<subject>/<unit-id>/<concept-id>` (旧 hash 默认 math)
- 数据:`src/data/physics/` 子目录,unit id 用 `phy-` 前缀
- localStorage 按科目分隔

---

## Phase A — 架构改造(已完成)
- types 加 SubjectId/Subject ✓
- progress 按 subject 分隔 ✓
- SubjectTabs 组件 ✓
- App.tsx 重写支持科目切换 ✓
- physicsCourse 占位 ✓
- 252 数学测试全过 ✓

## Phase B — 物理基础设施(进行中)
- types.ts 加 18 个 physics widget kinds + 8 个 figure types ✓
- 派 4 个 subagent 并行做 widgets:
  - B1: 角色 + 力学(scientistCharacter / speedDistanceTime / forceVectors / frictionDemo / leverBalance / pulleySystem / buoyancyTank / pressureColumn) — 8 个
  - B2: 声光热(waveAnimator / lightRefractor / lensRayDiagram / temperatureSimulator / densityBalance / heatExchange) — 6 个
  - B3: 电磁(circuitBuilder / ohmsLaw / powerCalculator / magneticField / electromagneticInduction) — 5 个
  - B4: 8 个 figure(scientistSay / forceArrowMini / circuitMini / waveMini / lightPathMini / magneticLineMini / thermometerPhysMini / moleculeMini)
- Widget.tsx + ExplainSection.tsx 派发

## Phase C — 物理内容(8上→9下)
按学期分批:
- C1: 八上 1-3 单元(运动 / 声 / 光,~12 concept)
- C2: 八上 4-6 单元(物态 / 质量密度 / 期末,~12 concept)
- C3: 八下 1-3 单元(力 / 压强 / 浮力,~12 concept)
- C4: 八下 4-5 单元(简单机械 / 综合,~12 concept)
- C5: 九上 1-3 单元(内能 / 电学初步 / 欧姆定律,~12 concept)
- C6: 九上 4-5 单元(电功率 / 综合,~12 concept)
- C7: 九下 1-3 单元(电与磁 / 能量,~12 concept)
- C8: 九下 4-5 单元(信息能源 / 复习,~12 concept)

每概念结构:
- scenario(故事化开场 + 角色 emoji)
- explain(≥2 inline figure,emoji 增强亲切感)
- demo widget(实验模拟,可拖拽/可调参数)
- 8 题(6 base + 2 plus)
- reflection

## Phase D — 注册 + 终审
- 9 unit 注册到 physicsCourse
- 全套测试 + build

## 验收

- 顶部"📚 数学 / ⚡ 物理"切换流畅
- 物理 24 unit / ~96 concept
- 每概念 ≥3 个动画元素(主 widget + 2 figure)
- 沪教版目录(待核验)
- 上海本地化(地铁刹车 / 外滩看船 / 东方明珠 / 弄堂)
- 测试 252+ pass,build 干净
