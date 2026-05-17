# 强化版 AI 学生 Agent — 设计方案

> **上游**:`src/components/TutorPanel.tsx` + `server/api-server.mjs` 现有 "AI学生" 模式。
> **版本**:v1 | 2026-05-18

## 0. 范围

把现有的"AI 学生让孩子当老师"对话框,升级成一个**更会诱导、有记忆**的小学生 agent。**核心定位不变**:AI 永远扮演学生,孩子扮演小老师,反向教学法保留。

**这一版只做两件事**:
1. 诱导策略多样化(从只会"为什么"扩到 7 种技巧,LLM 自选)
2. 跨节记忆 + 孩子画像(localStorage 持久化,后端 prompt 注入)

**明确不做**(YAGNI):多模态(图/语音)、AI 主动行为、多角色拆分、服务端账号体系、ReAct 工具调用、跨设备同步(v1)。

## 1. 强化 1:诱导策略菜单

### 1.1 7 条策略

在 `buildPrompt` 的 system message 里追加一份策略清单,让 LLM 根据孩子上一段回答的清晰度/深度/举例多寡自选 1-2 条用:

| 策略 | 触发场景 | 学生侧示例 |
|---|---|---|
| **装糊涂** | 孩子讲了抽象规则 | "那 -5 的'相反'到底指哪个数呀?" |
| **故意答错** | 孩子讲完核心 | "所以 -3 比 -1 大,对吧?因为 3 大嘛" |
| **反例挑战** | 没讲边界 | "那 0 是正数还是负数呢?" |
| **生活类比追问** | 没联系生活 | "温度的负数懂了,那 B1 楼层呢?" |
| **跨概念联系** | 当前讲扎实 | "上节的'相反数'和现在讲的负数,是一回事吗?" |
| **要求举例** | 讲规则不举例 | "能不能给我举个 -3 比 -7 大的真实场景?" |
| **要求画/写** | 抽象一长段后 | "你能画个数轴帮我理解吗?" |

### 1.2 写进 prompt 的位置

`server/api-server.mjs` 的 `buildPrompt` system message 在已有的"AI学生角色定义"后面**追加一节**(标题"## 诱导技巧菜单"),列出上述 7 条,再用一句话指示 LLM 选择规则:

> "根据小老师上一段回答的清晰度、深度、是否举例,挑 1-2 条最合适的技巧。同一段对话里不要重复使用同一条;若已经用过装糊涂,下次换故意答错或反例。"

不写硬规则引擎,完全靠 LLM 自决策。

### 1.3 兼容现有约束

策略菜单**叠加在现有约束上**,不替换:
- 每次回复 ≤ 120 字
- 不直接讲答案
- 资料没有的内容要说"超出我们这节课资料了"
- 不空话("听不懂""不知道"被禁止)

策略菜单的工作是**让"不直接讲答案"这件事变得有趣**,不是放飞 LLM。

## 2. 强化 2:孩子画像 + 跨节记忆

### 2.1 数据结构(存浏览器 localStorage)

新 storage key:`math-tutor-student-profile-v1`。

```ts
// src/lib/studentProfile.ts
export type StudentProfile = {
  version: 1;
  generalStrengths: string[];      // 整体强项,如"会用生活例子" 最多 5 条
  generalWeaknesses: string[];     // 整体弱点,如"讲规则爱漏 0 边界" 最多 5 条
  perConcept: Record<string, {     // key = `${subject}/${unit}/${concept}` (与 TutorPanel currentId 一致)
    keyMoments: string[];          // ≤ 3 句,孩子在此 concept 讲对/卡在哪
    needsFollowup: string[];       // ≤ 3 句,下次 AI 想追问的点
    lastUpdated: number;           // ms
  }>;
  recentLog: Array<{               // 最近 10 节切换历史
    ts: number;
    conceptId: string;
    summary: string;               // 一句话:这次对话讲了什么
  }>;
};

export function emptyProfile(): StudentProfile;
export function loadProfile(): StudentProfile;
export function saveProfile(p: StudentProfile): void;
export function mergeProfile(base: StudentProfile, patch: ProfilePatch): StudentProfile;
export function trimProfile(p: StudentProfile): StudentProfile;   // 应用 cap

export type ProfilePatch = {
  // 所有字段都是可选的,只 patch 该改的
  generalStrengths?: { add?: string[]; remove?: string[] };
  generalWeaknesses?: { add?: string[]; remove?: string[] };
  perConcept?: Record<string, {
    keyMoments?: string[];          // 覆盖该 concept 的 keyMoments
    needsFollowup?: string[];
  }>;
  recentLogEntry?: { conceptId: string; summary: string };  // 追加一条到 recentLog
};
```

### 2.2 Cap(防膨胀)

`trimProfile` 应用:
- `generalStrengths` ≤ 5
- `generalWeaknesses` ≤ 5
- `perConcept` ≤ 30 个 entry(超过时按 `lastUpdated` 旧的先删)
- 每个 concept 的 `keyMoments` ≤ 3 句、`needsFollowup` ≤ 3 句、每句 ≤ 60 字
- `recentLog` ≤ 10 条

### 2.3 更新时机

**不**在每条聊天消息后更新(贵)。只在以下两个时机触发 LLM 调用更新画像:

1. 孩子在 TutorPanel 按 **"清空对话"** 按钮
2. 孩子**切换到另一个 concept**(currentId 变化触发的 useEffect)

如果当前 concept 的对话只有 < 3 轮(< 6 条消息),跳过更新(信息量太少不值得调一次 LLM)。

### 2.4 后端新 endpoint

`POST /api/tutor/profile_update`,请求:

```ts
{
  currentProfile: StudentProfile;   // 当前 localStorage 里的画像
  conceptId: string;
  conceptTitle: string;              // 给 LLM 一点上下文
  messages: Array<{ role: 'teacher' | 'student'; content: string }>;  // 这段对话
}
```

响应:

```ts
{ patch: ProfilePatch }     // 给前端 merge
// 或 { patch: null }       // 信息量不足或失败,前端跳过 merge
```

LLM 调用:用一个 dedicated system prompt 让 DeepSeek 输出严格 JSON(`response_format: { type: 'json_object' }` 如果 DeepSeek 支持;不支持就用"只输出 JSON,不要任何其他文字"的提示 + 服务端 `JSON.parse` 包 try/catch)。

system prompt 模板:

> "你正在维护一份'小老师(小学生)画像'。给你这节课的对话和现有画像,产出一个增量 patch。
>
> 规则:
> - 只写**这节课新观察到**的强项/弱点/关键时刻/追问点
> - 不要复述现有画像里已有的内容
> - 字段都可选,没有新观察就别填
> - 每条短句,≤ 60 字
> - 输出必须是合法 JSON,符合给定 schema"

返回的 patch 由前端 `mergeProfile` + `trimProfile` 应用到 localStorage。

### 2.5 注入到聊天 prompt

`/api/tutor/chat` 请求里新增 `studentProfile` 字段(可选,前端传),后端把它**压缩成精华文本**塞进 system prompt:

```
## 你对小老师的了解(累积观察)
强项:[generalStrengths join '、']
弱点:[generalWeaknesses join '、']
你这节课要追问的点(从画像里取):[perConcept[currentId].needsFollowup join '、']
上次此 concept 关键时刻:[perConcept[currentId].keyMoments join '、']
最近其他 concept 摘要(供必要时引用):[recentLog 最后 3 条 join '\n']
```

如果 `studentProfile` 为空(首次使用),system prompt 跳过此段。

### 2.6 Schema 校验 + 兜底

`mergeProfile` 在 merge 前用一个简单的 type-guard 校验 patch 形状:
- 不是 object → 跳过
- 任何字段类型错 → 该字段被忽略
- 字符串超长 → 截到 60 字
- 数组超长 → 截到 cap

绝不抛错让 React 树崩溃。失败就当 profile_update 没发生,主聊天继续工作。

## 3. 改动范围

### 3.1 新文件

```
src/lib/studentProfile.ts          # schema + load/save/merge/trim
src/lib/studentProfile.test.ts     # 单元测试
```

### 3.2 改的文件

```
server/api-server.mjs              # buildPrompt 加策略菜单 + 注入画像;新 endpoint profile_update
src/components/TutorPanel.tsx      # 发请求带 profile;切换/清空时触发 profile_update
```

### 3.3 不改的文件

- React 现有组件结构、路由、UnitTabs、ConceptPage 等全部不动
- 现有 progress.ts、checkAnswer.ts 不动(画像和 progress 是两份独立数据)
- `package.json` 不引新依赖

## 4. 测试

### 4.1 单元测试(`studentProfile.test.ts`)

- `emptyProfile` 返回正确形状
- `loadProfile` 在 localStorage 空时返回 emptyProfile
- `loadProfile` 在 JSON 损坏时返回 emptyProfile(不抛错)
- `saveProfile` + `loadProfile` round-trip
- `mergeProfile`:
  - `generalStrengths.add` 追加但不重复(去重)
  - `generalStrengths.remove` 移除指定
  - `perConcept` 部分字段更新不影响其他字段
  - `recentLogEntry` 追加到 recentLog 末尾
- `trimProfile`:
  - 超过 cap 的数组被截断
  - perConcept 超过 30 时按 lastUpdated 删旧
  - keyMoments/needsFollowup 每条 ≤ 60 字
- 校验:垃圾 patch(字段类型错)被安全忽略

### 4.2 后端 prompt builder 测试

`server/api-server.test.mjs`(如不存在则新建):
- buildPrompt 输出包含 7 条策略关键词("装糊涂""故意答错"等)
- 当传入 studentProfile 时,system message 含强项/弱点段
- 当 studentProfile 缺失时,system message 不出现该段

### 4.3 不做的测试

- 不真打 DeepSeek API(慢、不稳定、要 key)
- 不做 E2E 浏览器测试

## 5. 部署

- 前后端在同一个项目里,部署走现成 `deploy_tencent.py`(已自动带 `.deepseek_key`)
- 完工后:
  1. `npm test` 全绿
  2. `npm run build`
  3. 重打 `math-tutor-dist.tgz`
  4. `python3 deploy_tencent.py`
  5. `curl http://111.229.114.222/api/tutor/profile_update` 自测一下新 endpoint
- 同时也 push 到 GitHub 走 Pages 部署(GitHub Pages 上 API 不工作 — 但前端代码会被部署到位,届时换更好的策略再启用 API)

## 6. 风险 & 兜底

| 风险 | 兜底 |
|---|---|
| LLM 输出 patch 不是合法 JSON | `JSON.parse` 包 try/catch → 返回 `{patch: null}` |
| LLM 输出 schema 错(字段类型不对) | `mergeProfile` 校验,该字段忽略 |
| 画像增长导致 localStorage 爆 | `trimProfile` 在每次 merge 后强制应用 cap |
| profile_update 超时 / 网络错 | 前端 fetch 失败时静默 skip,不影响主聊天;不重试 |
| DeepSeek API key 失效 | 主聊天和 profile_update 都返回错;前端 catch 后聊天面板显示 error,profile_update 直接 swallow |
| 现有 TutorPanel 用户没有 profile | `studentProfile` 字段可选,后端 prompt 跳过画像段;首次使用就和现有行为完全一致 |

## 7. 验收标准

完工时:
- [ ] 单元测试 npm test 全绿(新增 ≥ 8 条 profile 测试 + 2 条 prompt builder 测试)
- [ ] 前端 `tsc --noEmit` 干净
- [ ] `npm run build` 成功
- [ ] 腾讯云部署后 `/api/health` 还是 200,`/api/tutor/chat` 仍可用
- [ ] 新 endpoint `/api/tutor/profile_update` 返回合法 JSON
- [ ] localStorage 里能看到 `math-tutor-student-profile-v1` key 在切换概念后被写入
- [ ] 二次进入同一 concept 时,DeepSeek 回复里能"自然"引用上次的关键时刻(人工 spot-check 一次即可)

## 8. v2 想做的(不在本次范围)

- "看 AI 对我的印象"按钮:可视化展示 localStorage 里的画像
- "导出/导入画像 JSON" 解决跨设备
- 多模态(画图、语音)
- AI 主动行为(主动提议复习)
- 服务端账号 + 真长期存储
