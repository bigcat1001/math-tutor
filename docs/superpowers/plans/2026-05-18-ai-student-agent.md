# 强化版 AI 学生 Agent 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 让现有的"AI 学生"对话面板升级成有 7 种诱导策略 + 跨节记忆的小学生 agent,同时不打破现有功能。

**Architecture:** 前端在 localStorage 维护一份 `StudentProfile` JSON,每次 chat 调用时附带传给后端,后端把它压成几行注入到 system prompt;切换概念或清空对话时,前端调一个新的 `/api/tutor/profile_update` 端点让 DeepSeek 输出 patch,merge 回 localStorage。诱导策略菜单写死在后端 system prompt 里,由 LLM 自选。

**Tech Stack:** TypeScript + React 19 (前端)、Node.js + 原生 http (后端)、Vitest (单测)、DeepSeek-v4-flash (LLM)。

**Spec:** `docs/superpowers/specs/2026-05-18-ai-student-agent-design.md`

---

## File Structure

**Create**:
- `src/lib/studentProfile.ts` — schema、load/save、merge、trim
- `src/lib/studentProfile.test.ts` — 单元测试
- `server/buildPrompt.test.mjs` — buildPrompt 单元测试

**Modify**:
- `vitest.config` (写在 vite.config.ts 里) — include 加 `server/**/*.test.mjs`
- `server/api-server.mjs` — export buildPrompt;buildPrompt 加策略菜单 + 注入 profile;新 endpoint `/api/tutor/profile_update`
- `src/components/TutorPanel.tsx` — 请求带 profile;切换/清空触发 profile_update

每个文件单一职责:`studentProfile.ts` 是纯 data 模块;`buildPrompt` 是纯函数(LLM 调用与 IO 分离);`TutorPanel.tsx` 只管 UI 编排。

---

## Task 1: 创建 StudentProfile 类型 + emptyProfile

**Files:**
- Create: `src/lib/studentProfile.ts`
- Create: `src/lib/studentProfile.test.ts`

- [ ] **Step 1: 写失败测试**

写到 `src/lib/studentProfile.test.ts`:

```ts
import { describe, test, expect } from 'vitest';
import { emptyProfile, type StudentProfile } from './studentProfile';

describe('emptyProfile', () => {
  test('返回正确形状', () => {
    const p: StudentProfile = emptyProfile();
    expect(p.version).toBe(1);
    expect(p.generalStrengths).toEqual([]);
    expect(p.generalWeaknesses).toEqual([]);
    expect(p.perConcept).toEqual({});
    expect(p.recentLog).toEqual([]);
  });
});
```

- [ ] **Step 2: 跑测试看失败**

Run: `npx vitest run src/lib/studentProfile.test.ts`
Expected: FAIL — Cannot find module './studentProfile'

- [ ] **Step 3: 写最小实现**

`src/lib/studentProfile.ts`:

```ts
export type StudentProfile = {
  version: 1;
  generalStrengths: string[];
  generalWeaknesses: string[];
  perConcept: Record<string, {
    keyMoments: string[];
    needsFollowup: string[];
    lastUpdated: number;
  }>;
  recentLog: Array<{ ts: number; conceptId: string; summary: string }>;
};

export function emptyProfile(): StudentProfile {
  return {
    version: 1,
    generalStrengths: [],
    generalWeaknesses: [],
    perConcept: {},
    recentLog: [],
  };
}
```

- [ ] **Step 4: 跑测试看绿**

Run: `npx vitest run src/lib/studentProfile.test.ts`
Expected: PASS, 1 test

- [ ] **Step 5: Commit**

```bash
git add src/lib/studentProfile.ts src/lib/studentProfile.test.ts
git commit -m "feat(profile): StudentProfile type + emptyProfile"
```

---

## Task 2: load/save 到 localStorage

**Files:**
- Modify: `src/lib/studentProfile.ts`
- Modify: `src/lib/studentProfile.test.ts`

- [ ] **Step 1: 加失败测试**

在 `src/lib/studentProfile.test.ts` 末尾追加:

```ts
import { loadProfile, saveProfile } from './studentProfile';
import { beforeEach } from 'vitest';

describe('load/save', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('loadProfile 在 localStorage 空时返回 emptyProfile', () => {
    expect(loadProfile()).toEqual(emptyProfile());
  });

  test('loadProfile 在 JSON 损坏时返回 emptyProfile,不抛错', () => {
    localStorage.setItem('math-tutor-student-profile-v1', '{not-json');
    expect(loadProfile()).toEqual(emptyProfile());
  });

  test('loadProfile 在 version 不对时返回 emptyProfile', () => {
    localStorage.setItem('math-tutor-student-profile-v1', JSON.stringify({ version: 99 }));
    expect(loadProfile()).toEqual(emptyProfile());
  });

  test('saveProfile + loadProfile round-trip', () => {
    const p: StudentProfile = {
      ...emptyProfile(),
      generalStrengths: ['会用生活例子'],
    };
    saveProfile(p);
    expect(loadProfile()).toEqual(p);
  });
});
```

- [ ] **Step 2: 跑测试看失败**

Run: `npx vitest run src/lib/studentProfile.test.ts`
Expected: FAIL — loadProfile/saveProfile is not exported

- [ ] **Step 3: 实现**

在 `src/lib/studentProfile.ts` 末尾追加:

```ts
const STORAGE_KEY = 'math-tutor-student-profile-v1';

export function loadProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProfile();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1) return emptyProfile();
    return {
      version: 1,
      generalStrengths: Array.isArray(parsed.generalStrengths) ? parsed.generalStrengths : [],
      generalWeaknesses: Array.isArray(parsed.generalWeaknesses) ? parsed.generalWeaknesses : [],
      perConcept: (parsed.perConcept && typeof parsed.perConcept === 'object') ? parsed.perConcept : {},
      recentLog: Array.isArray(parsed.recentLog) ? parsed.recentLog : [],
    };
  } catch {
    return emptyProfile();
  }
}

export function saveProfile(p: StudentProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // 隐私模式 / 配额满 → 静默忽略
  }
}
```

- [ ] **Step 4: 跑测试看绿**

Run: `npx vitest run src/lib/studentProfile.test.ts`
Expected: PASS, 5 tests

- [ ] **Step 5: Commit**

```bash
git add src/lib/studentProfile.ts src/lib/studentProfile.test.ts
git commit -m "feat(profile): load/save with localStorage + JSON safety"
```

---

## Task 3: trimProfile (应用 cap)

**Files:**
- Modify: `src/lib/studentProfile.ts`
- Modify: `src/lib/studentProfile.test.ts`

- [ ] **Step 1: 加失败测试**

```ts
import { trimProfile } from './studentProfile';

describe('trimProfile', () => {
  test('generalStrengths 超 5 条被截到 5', () => {
    const p = { ...emptyProfile(), generalStrengths: ['a','b','c','d','e','f','g'] };
    expect(trimProfile(p).generalStrengths).toHaveLength(5);
    expect(trimProfile(p).generalStrengths).toEqual(['a','b','c','d','e']);
  });

  test('generalWeaknesses 超 5 条被截到 5', () => {
    const p = { ...emptyProfile(), generalWeaknesses: ['1','2','3','4','5','6'] };
    expect(trimProfile(p).generalWeaknesses).toHaveLength(5);
  });

  test('keyMoments/needsFollowup 每条 ≤ 60 字,每数组 ≤ 3 条', () => {
    const long = 'x'.repeat(80);
    const p = {
      ...emptyProfile(),
      perConcept: {
        'a/b/c': {
          keyMoments: [long, 'short', 'x', 'overflow'],
          needsFollowup: [long, long, long, long],
          lastUpdated: 1,
        },
      },
    };
    const t = trimProfile(p);
    expect(t.perConcept['a/b/c'].keyMoments).toHaveLength(3);
    expect(t.perConcept['a/b/c'].keyMoments[0].length).toBe(60);
    expect(t.perConcept['a/b/c'].needsFollowup).toHaveLength(3);
  });

  test('perConcept 超 30 entry 按 lastUpdated 旧的先删', () => {
    const perConcept: StudentProfile['perConcept'] = {};
    for (let i = 0; i < 35; i++) {
      perConcept[`k${i}`] = { keyMoments: [], needsFollowup: [], lastUpdated: i };
    }
    const trimmed = trimProfile({ ...emptyProfile(), perConcept });
    const keys = Object.keys(trimmed.perConcept);
    expect(keys.length).toBe(30);
    expect(keys).not.toContain('k0');
    expect(keys).toContain('k34');
  });

  test('recentLog 超 10 条被截到最近 10 条', () => {
    const recentLog = Array.from({ length: 15 }, (_, i) => ({
      ts: i, conceptId: `c${i}`, summary: `s${i}`,
    }));
    const trimmed = trimProfile({ ...emptyProfile(), recentLog });
    expect(trimmed.recentLog).toHaveLength(10);
    expect(trimmed.recentLog[0].conceptId).toBe('c5');
    expect(trimmed.recentLog[9].conceptId).toBe('c14');
  });
});
```

- [ ] **Step 2: 跑测试看失败**

Run: `npx vitest run src/lib/studentProfile.test.ts`
Expected: FAIL — trimProfile not exported

- [ ] **Step 3: 实现**

在 `src/lib/studentProfile.ts` 末尾追加:

```ts
const CAP = {
  generalStrengths: 5,
  generalWeaknesses: 5,
  keyMomentsPerConcept: 3,
  followupPerConcept: 3,
  charPerLine: 60,
  perConceptCount: 30,
  recentLogCount: 10,
} as const;

function trimStringArray(arr: string[], maxItems: number, maxChars: number): string[] {
  return arr.slice(0, maxItems).map((s) => (s.length > maxChars ? s.slice(0, maxChars) : s));
}

export function trimProfile(p: StudentProfile): StudentProfile {
  const trimmedPerConcept: StudentProfile['perConcept'] = {};
  const entries = Object.entries(p.perConcept)
    .sort(([, a], [, b]) => b.lastUpdated - a.lastUpdated)   // 新的在前
    .slice(0, CAP.perConceptCount);
  for (const [k, v] of entries) {
    trimmedPerConcept[k] = {
      keyMoments: trimStringArray(v.keyMoments, CAP.keyMomentsPerConcept, CAP.charPerLine),
      needsFollowup: trimStringArray(v.needsFollowup, CAP.followupPerConcept, CAP.charPerLine),
      lastUpdated: v.lastUpdated,
    };
  }
  return {
    version: 1,
    generalStrengths: p.generalStrengths.slice(0, CAP.generalStrengths),
    generalWeaknesses: p.generalWeaknesses.slice(0, CAP.generalWeaknesses),
    perConcept: trimmedPerConcept,
    recentLog: p.recentLog.slice(-CAP.recentLogCount),
  };
}
```

- [ ] **Step 4: 跑测试看绿**

Run: `npx vitest run src/lib/studentProfile.test.ts`
Expected: PASS, 10 tests

- [ ] **Step 5: Commit**

```bash
git add src/lib/studentProfile.ts src/lib/studentProfile.test.ts
git commit -m "feat(profile): trimProfile applies caps and prunes oldest concepts"
```

---

## Task 4: mergeProfile + ProfilePatch

**Files:**
- Modify: `src/lib/studentProfile.ts`
- Modify: `src/lib/studentProfile.test.ts`

- [ ] **Step 1: 加失败测试**

```ts
import { mergeProfile, type ProfilePatch } from './studentProfile';

describe('mergeProfile', () => {
  test('generalStrengths.add 追加且去重', () => {
    const base = { ...emptyProfile(), generalStrengths: ['会举例'] };
    const patch: ProfilePatch = {
      generalStrengths: { add: ['会举例', '敢纠错'] },   // '会举例' 已存在,应去重
    };
    const out = mergeProfile(base, patch);
    expect(out.generalStrengths).toEqual(['会举例', '敢纠错']);
  });

  test('generalStrengths.remove 移除指定', () => {
    const base = { ...emptyProfile(), generalStrengths: ['a', 'b', 'c'] };
    const out = mergeProfile(base, { generalStrengths: { remove: ['b'] } });
    expect(out.generalStrengths).toEqual(['a', 'c']);
  });

  test('perConcept 部分字段更新不影响其他字段', () => {
    const base: StudentProfile = {
      ...emptyProfile(),
      perConcept: {
        'a/b/c': { keyMoments: ['old km'], needsFollowup: ['old fu'], lastUpdated: 100 },
      },
    };
    const patch: ProfilePatch = {
      perConcept: { 'a/b/c': { keyMoments: ['new km'] } },
    };
    const out = mergeProfile(base, patch);
    expect(out.perConcept['a/b/c'].keyMoments).toEqual(['new km']);
    expect(out.perConcept['a/b/c'].needsFollowup).toEqual(['old fu']);
    expect(out.perConcept['a/b/c'].lastUpdated).toBeGreaterThanOrEqual(100);  // 更新时戳
  });

  test('perConcept 新 concept 自动建空 entry', () => {
    const base = emptyProfile();
    const patch: ProfilePatch = {
      perConcept: { 'new/concept/id': { keyMoments: ['首次'] } },
    };
    const out = mergeProfile(base, patch);
    expect(out.perConcept['new/concept/id'].keyMoments).toEqual(['首次']);
    expect(out.perConcept['new/concept/id'].needsFollowup).toEqual([]);
  });

  test('recentLogEntry 追加到 recentLog 末尾', () => {
    const base = emptyProfile();
    const patch: ProfilePatch = {
      recentLogEntry: { conceptId: 'a/b/c', summary: '今天讲了负数' },
    };
    const out = mergeProfile(base, patch);
    expect(out.recentLog).toHaveLength(1);
    expect(out.recentLog[0].conceptId).toBe('a/b/c');
    expect(out.recentLog[0].summary).toBe('今天讲了负数');
    expect(typeof out.recentLog[0].ts).toBe('number');
  });

  test('垃圾 patch (非 object 字段) 被安全忽略', () => {
    const base = emptyProfile();
    const garbage = { generalStrengths: 'not-an-object', perConcept: 123 } as unknown as ProfilePatch;
    const out = mergeProfile(base, garbage);
    expect(out).toEqual(base);   // 应保持不变
  });

  test('mergeProfile 后自动应用 cap', () => {
    const base = { ...emptyProfile(), generalStrengths: ['1','2','3','4'] };
    const patch: ProfilePatch = { generalStrengths: { add: ['5', '6', '7'] } };  // 加 3 个会到 7,但 cap 5
    const out = mergeProfile(base, patch);
    expect(out.generalStrengths).toHaveLength(5);
  });
});
```

- [ ] **Step 2: 跑测试看失败**

Run: `npx vitest run src/lib/studentProfile.test.ts`
Expected: FAIL — mergeProfile not exported

- [ ] **Step 3: 实现**

在 `src/lib/studentProfile.ts` 末尾追加:

```ts
export type ProfilePatch = {
  generalStrengths?: { add?: string[]; remove?: string[] };
  generalWeaknesses?: { add?: string[]; remove?: string[] };
  perConcept?: Record<string, {
    keyMoments?: string[];
    needsFollowup?: string[];
  }>;
  recentLogEntry?: { conceptId: string; summary: string };
};

function isObj(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

function applyAddRemove(base: string[], patch: { add?: string[]; remove?: string[] } | undefined): string[] {
  if (!isObj(patch)) return base;
  let result = [...base];
  if (Array.isArray(patch.remove)) {
    result = result.filter((s) => !patch.remove!.includes(s));
  }
  if (Array.isArray(patch.add)) {
    for (const item of patch.add) {
      if (typeof item === 'string' && !result.includes(item)) result.push(item);
    }
  }
  return result;
}

export function mergeProfile(base: StudentProfile, patch: ProfilePatch): StudentProfile {
  if (!isObj(patch)) return base;

  const next: StudentProfile = {
    version: 1,
    generalStrengths: isObj(patch.generalStrengths)
      ? applyAddRemove(base.generalStrengths, patch.generalStrengths as { add?: string[]; remove?: string[] })
      : base.generalStrengths,
    generalWeaknesses: isObj(patch.generalWeaknesses)
      ? applyAddRemove(base.generalWeaknesses, patch.generalWeaknesses as { add?: string[]; remove?: string[] })
      : base.generalWeaknesses,
    perConcept: { ...base.perConcept },
    recentLog: [...base.recentLog],
  };

  if (isObj(patch.perConcept)) {
    for (const [cid, cpatch] of Object.entries(patch.perConcept)) {
      if (!isObj(cpatch)) continue;
      const existing = next.perConcept[cid] ?? { keyMoments: [], needsFollowup: [], lastUpdated: 0 };
      next.perConcept[cid] = {
        keyMoments: Array.isArray(cpatch.keyMoments) ? cpatch.keyMoments.filter((s) => typeof s === 'string') : existing.keyMoments,
        needsFollowup: Array.isArray(cpatch.needsFollowup) ? cpatch.needsFollowup.filter((s) => typeof s === 'string') : existing.needsFollowup,
        lastUpdated: Date.now(),
      };
    }
  }

  if (isObj(patch.recentLogEntry)) {
    const entry = patch.recentLogEntry as { conceptId?: unknown; summary?: unknown };
    if (typeof entry.conceptId === 'string' && typeof entry.summary === 'string') {
      next.recentLog.push({ ts: Date.now(), conceptId: entry.conceptId, summary: entry.summary });
    }
  }

  return trimProfile(next);
}
```

- [ ] **Step 4: 跑测试看绿**

Run: `npx vitest run src/lib/studentProfile.test.ts`
Expected: PASS, 17 tests

- [ ] **Step 5: Commit**

```bash
git add src/lib/studentProfile.ts src/lib/studentProfile.test.ts
git commit -m "feat(profile): mergeProfile with patch schema + safe fallback for garbage input"
```

---

## Task 5: vitest config 加 server/ 测试 + export buildPrompt

**Files:**
- Modify: `vite.config.ts`
- Modify: `server/api-server.mjs`

- [ ] **Step 1: 改 vitest include 让 server/ 测试被跑**

修改 `vite.config.ts` 第 11 行附近 `test.include` 数组:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test-setup.ts',
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'server/**/*.test.mjs'],
    exclude: ['node_modules', 'dist', 'backups', '.superpowers'],
  },
});
```

- [ ] **Step 2: export buildPrompt**

修改 `server/api-server.mjs`,把 `function buildPrompt` 改成 `export function buildPrompt`:

```js
// 第 34 行附近原:
// function buildPrompt(payload) { ... }
// 改成:
export function buildPrompt(payload) {
  // ... 原内容不动 ...
}
```

- [ ] **Step 3: 跑全套测试确认不破**

Run: `npx vitest run`
Expected: 现有测试仍全绿(应该 ≥ 334 testing,加上 17 个 profile 测试 = 351 左右)

- [ ] **Step 4: Commit**

```bash
git add vite.config.ts server/api-server.mjs
git commit -m "chore(test): include server/**/*.test.mjs in vitest + export buildPrompt"
```

---

## Task 6: buildPrompt 加 7 条诱导策略菜单

**Files:**
- Create: `server/buildPrompt.test.mjs`
- Modify: `server/api-server.mjs`

- [ ] **Step 1: 写失败测试**

`server/buildPrompt.test.mjs`:

```js
import { describe, test, expect } from 'vitest';
import { buildPrompt } from './api-server.mjs';

describe('buildPrompt 诱导策略菜单', () => {
  const minimalPayload = {
    current: {
      id: 'math/u1/c1',
      subjectTitle: '数学', unitTitle: '正负数', conceptTitle: '为什么要有负数',
      text: '资料文本',
    },
    snippets: [],
    messages: [],
  };

  test('system message 含 7 种策略关键词', () => {
    const messages = buildPrompt(minimalPayload);
    const system = messages.find((m) => m.role === 'system');
    expect(system).toBeDefined();
    const content = system.content;
    expect(content).toMatch(/装糊涂/);
    expect(content).toMatch(/故意答错/);
    expect(content).toMatch(/反例/);
    expect(content).toMatch(/生活类比/);
    expect(content).toMatch(/跨概念/);
    expect(content).toMatch(/举例|举.*例子/);
    expect(content).toMatch(/画|写/);
  });

  test('system message 含"挑 1-2 条"的策略选择指示', () => {
    const messages = buildPrompt(minimalPayload);
    const system = messages.find((m) => m.role === 'system');
    expect(system.content).toMatch(/1.{0,3}2.{0,3}条|挑.{0,3}1.{0,5}2|选.{0,3}1.{0,5}2/);
  });

  test('保留原有约束:120 字、不直接讲答案、资料外说超纲', () => {
    const messages = buildPrompt(minimalPayload);
    const system = messages.find((m) => m.role === 'system');
    expect(system.content).toMatch(/120/);
    expect(system.content).toMatch(/不.{0,3}直接.{0,3}(替|讲|做|完成)/);
    expect(system.content).toMatch(/超出.{0,3}资料|资料.{0,5}没/);
  });
});
```

- [ ] **Step 2: 跑测试看失败**

Run: `npx vitest run server/buildPrompt.test.mjs`
Expected: FAIL — content 里没有"装糊涂"等关键词

- [ ] **Step 3: 改 buildPrompt 在 system message 加策略段**

在 `server/api-server.mjs` 的 `buildPrompt` 函数里,把 system message 的 content 数组扩展(在原有约束行之后追加策略菜单段):

```js
export function buildPrompt(payload) {
  // ... 原 snippets/current/historySummary 计算逻辑不动 ...

  return [
    {
      role: 'system',
      content: [
        '你在一个数学和物理学习小程序里扮演"AI学生",孩子扮演"小老师"。',
        '互动目标是让孩子通过讲解、追问、举例来巩固知识。你必须采用苏格拉底式问答。',
        '你不是老师,不要长篇讲课;优先表现为一个认真但会困惑的学生。',
        '每次回复最多 120 个中文字,通常只问 1 个具体问题。',
        '只围绕提供的课程资料、案例、故事、练习和当前知识点回答;资料没有的内容要说"这个超出我们这节课资料了"。',
        '不要直接替孩子完成整题;如果孩子说错,先指出疑惑点,再用反问引导他修正。',
        '禁止只回复"听不懂""我不懂"这类空话。即使没听懂,也必须指出具体卡点,并围绕当前资料提出一个可回答的问题。',
        '其他知识点的历史只能当背景,不要把它当成当前页面正在讨论的内容。',
        '',
        '## 诱导技巧菜单(挑 1-2 条用,不要每次都用同一条):',
        '- **装糊涂**:孩子讲了抽象规则后,装作没听懂某个具体词,让他用更简单的话或例子说明。',
        '  例:"那 -5 的\'相反\'到底指哪个数呀?"',
        '- **故意答错**:孩子讲完核心规则后,故意用一个错误的复述,让他纠正你。',
        '  例:"所以 -3 比 -1 大,对吧?因为 3 大嘛。"',
        '- **反例挑战**:孩子讲了规则但没讨论边界,提一个边界情况让他判断。',
        '  例:"那 0 是正数还是负数呢?"',
        '- **生活类比追问**:孩子讲了数学定义,问能不能换一个生活场景。',
        '  例:"温度的负数我懂了,那楼里的 B1 楼层也是负数吗?"',
        '- **跨概念联系**:当前讲清楚后,把之前学过的相关概念拉进来对比。',
        '  例:"上节我们讲的\'相反数\',跟你现在讲的\'负数\'是一回事吗?"',
        '- **要求举例**:孩子在讲规则却没举例,要求他给一个具体场景。',
        '  例:"能不能给我举一个 -3 比 -7 大的真实例子?"',
        '- **要求画或写**:抽象一长段后,请他动手画一下或写一下。',
        '  例:"你能在纸上画个数轴帮我理解吗?"',
        '',
        '## 怎么选:',
        '根据小老师上一段回答的清晰度、深度、是否举例,挑 1-2 条最合适的技巧;',
        '同一段对话里不要重复使用同一条;若上轮已用装糊涂,这轮换故意答错或反例。',
      ].join('\n'),
    },
    // ... 后面的 user message + assistant 历史 message 不变 ...
  ];
}
```

- [ ] **Step 4: 跑测试看绿**

Run: `npx vitest run server/buildPrompt.test.mjs`
Expected: PASS, 3 tests

也跑一次 src 测试确认没破:
Run: `npx vitest run`
Expected: 全绿

- [ ] **Step 5: Commit**

```bash
git add server/api-server.mjs server/buildPrompt.test.mjs
git commit -m "feat(prompt): add 7-strategy induction menu in AI-student system prompt"
```

---

## Task 7: buildPrompt 注入 studentProfile

**Files:**
- Modify: `server/api-server.mjs`
- Modify: `server/buildPrompt.test.mjs`

- [ ] **Step 1: 加失败测试**

在 `server/buildPrompt.test.mjs` 末尾追加:

```js
describe('buildPrompt 注入 studentProfile', () => {
  const baseCurrent = {
    id: 'math/u1/c1',
    subjectTitle: '数学', unitTitle: '正负数', conceptTitle: '为什么要有负数',
    text: '资料文本',
  };

  test('没传 studentProfile 时,system message 不包含画像段', () => {
    const messages = buildPrompt({ current: baseCurrent, snippets: [], messages: [] });
    const system = messages.find((m) => m.role === 'system');
    expect(system.content).not.toMatch(/对小老师的了解|强项|弱点/);
  });

  test('传 studentProfile 时,system message 含强项/弱点段', () => {
    const messages = buildPrompt({
      current: baseCurrent,
      snippets: [],
      messages: [],
      studentProfile: {
        version: 1,
        generalStrengths: ['会举生活例子', '敢纠错'],
        generalWeaknesses: ['漏 0 边界'],
        perConcept: {},
        recentLog: [],
      },
    });
    const system = messages.find((m) => m.role === 'system');
    expect(system.content).toMatch(/会举生活例子/);
    expect(system.content).toMatch(/敢纠错/);
    expect(system.content).toMatch(/漏 0 边界/);
  });

  test('当前 concept 的 needsFollowup 被注入"这节课要追问的点"', () => {
    const messages = buildPrompt({
      current: baseCurrent,
      snippets: [],
      messages: [],
      studentProfile: {
        version: 1,
        generalStrengths: [],
        generalWeaknesses: [],
        perConcept: {
          'math/u1/c1': {
            keyMoments: ['上次讲清楚了"相反方向"'],
            needsFollowup: ['追问他 0 算不算'],
            lastUpdated: 1,
          },
        },
        recentLog: [],
      },
    });
    const system = messages.find((m) => m.role === 'system');
    expect(system.content).toMatch(/追问他 0 算不算/);
    expect(system.content).toMatch(/上次讲清楚了/);
  });

  test('recentLog 最后 3 条被注入"最近其他 concept 摘要"', () => {
    const recentLog = [
      { ts: 1, conceptId: 'a', summary: 'A summary' },
      { ts: 2, conceptId: 'b', summary: 'B summary' },
      { ts: 3, conceptId: 'c', summary: 'C summary' },
      { ts: 4, conceptId: 'd', summary: 'D summary' },
    ];
    const messages = buildPrompt({
      current: baseCurrent, snippets: [], messages: [],
      studentProfile: {
        version: 1, generalStrengths: [], generalWeaknesses: [], perConcept: {}, recentLog,
      },
    });
    const system = messages.find((m) => m.role === 'system');
    expect(system.content).toMatch(/D summary/);
    expect(system.content).toMatch(/C summary/);
    expect(system.content).toMatch(/B summary/);
    expect(system.content).not.toMatch(/A summary/);
  });
});
```

- [ ] **Step 2: 跑测试看失败**

Run: `npx vitest run server/buildPrompt.test.mjs`
Expected: FAIL — 后 3 个测试期望的关键词没出现

- [ ] **Step 3: 在 buildPrompt 里加 profile 注入**

在 `server/api-server.mjs` 的 `buildPrompt` 函数体顶部加 profile 抽取逻辑,在 system message 的 content array 末尾追加画像段:

```js
export function buildPrompt(payload) {
  const snippets = Array.isArray(payload.snippets) ? payload.snippets.slice(0, 6) : [];
  const current = payload.current;
  const currentId = current?.id;
  // ... 原 messages/knowledge/historySummary 计算不动 ...

  // 新加: 画像抽取
  const profile = payload.studentProfile;
  const hasProfile = profile && profile.version === 1;
  const profileSection = hasProfile ? buildProfileSection(profile, currentId) : '';

  const systemLines = [
    '你在一个数学和物理学习小程序里扮演"AI学生",孩子扮演"小老师"。',
    // ... 原有 8 行 + 策略菜单不动 ...
  ];
  if (profileSection) {
    systemLines.push('', profileSection);
  }

  return [
    { role: 'system', content: systemLines.join('\n') },
    // ... user message + assistant 历史 不变 ...
  ];
}

function buildProfileSection(profile, currentId) {
  const lines = ['## 你对小老师的累积观察'];
  if (profile.generalStrengths.length) {
    lines.push(`强项:${profile.generalStrengths.join('、')}`);
  }
  if (profile.generalWeaknesses.length) {
    lines.push(`弱点:${profile.generalWeaknesses.join('、')}`);
  }
  const cur = currentId ? profile.perConcept?.[currentId] : null;
  if (cur?.needsFollowup?.length) {
    lines.push(`这节课你想追问的点:${cur.needsFollowup.join('、')}`);
  }
  if (cur?.keyMoments?.length) {
    lines.push(`上次此 concept 的关键时刻:${cur.keyMoments.join('、')}`);
  }
  const recent = Array.isArray(profile.recentLog) ? profile.recentLog.slice(-3) : [];
  if (recent.length) {
    const lines2 = recent.map((r) => `- ${r.conceptId}: ${r.summary}`).join('\n');
    lines.push(`最近其他 concept 摘要(仅供必要时引用):\n${lines2}`);
  }
  return lines.length > 1 ? lines.join('\n') : '';  // 只有标题就别加段
}
```

- [ ] **Step 4: 跑测试看绿**

Run: `npx vitest run server/buildPrompt.test.mjs`
Expected: PASS, 7 tests(3 + 4)

Run: `npx vitest run`
Expected: 全绿

- [ ] **Step 5: Commit**

```bash
git add server/api-server.mjs server/buildPrompt.test.mjs
git commit -m "feat(prompt): inject studentProfile into AI-student system prompt"
```

---

## Task 8: 新 endpoint /api/tutor/profile_update

**Files:**
- Modify: `server/api-server.mjs`

无单元测试(纯 IO + LLM 调用,集成测试在 Task 11 用 curl 验)。

- [ ] **Step 1: 加 handleProfileUpdate 函数**

在 `server/api-server.mjs` 里 `handleTutorChat` 后面追加:

```js
function buildProfileUpdatePrompt(payload) {
  const { currentProfile, conceptId, conceptTitle, messages } = payload;
  const summaryProfile = {
    generalStrengths: currentProfile?.generalStrengths ?? [],
    generalWeaknesses: currentProfile?.generalWeaknesses ?? [],
    knownConcept: currentProfile?.perConcept?.[conceptId] ?? null,
  };
  const dialog = (messages || [])
    .map((m) => `${m.role === 'teacher' ? '小老师' : 'AI学生'}: ${String(m.content || '').slice(0, 300)}`)
    .join('\n');
  return [
    {
      role: 'system',
      content: [
        '你是一个学习画像更新器。给你这节课的对话和现有画像,产出一个增量 patch。',
        '',
        '规则:',
        '- 只写**这节课新观察到**的强项/弱点/关键时刻/追问点;不复述现有画像。',
        '- 字段都可选,没有新观察就别填。',
        '- 每条短句中文 ≤ 60 字。',
        '- 输出**必须**是合法 JSON,且只输出 JSON,不要任何解释、不要 markdown 代码块包裹。',
        '',
        'JSON Schema:',
        '{',
        '  "generalStrengths": { "add": ["string"], "remove": ["string"] },',
        '  "generalWeaknesses": { "add": ["string"], "remove": ["string"] },',
        '  "perConcept": { "<conceptId>": { "keyMoments": ["string"], "needsFollowup": ["string"] } },',
        '  "recentLogEntry": { "conceptId": "string", "summary": "string" }',
        '}',
      ].join('\n'),
    },
    {
      role: 'user',
      content: [
        `## 现有画像精简版`,
        JSON.stringify(summaryProfile, null, 2),
        ``,
        `## 这节课的 concept`,
        `id: ${conceptId}`,
        `title: ${conceptTitle}`,
        ``,
        `## 对话记录`,
        dialog || '(空)',
      ].join('\n'),
    },
  ];
}

async function handleProfileUpdate(req, res) {
  if (!API_KEY) {
    json(res, 200, { patch: null });   // 没 key 时静默 skip,不算错
    return;
  }
  try {
    const payload = await readJson(req);
    if (!payload || !payload.conceptId || !Array.isArray(payload.messages) || payload.messages.length < 6) {
      json(res, 200, { patch: null });
      return;
    }
    const messages = buildProfileUpdatePrompt(payload);
    const response = await fetch(`${API_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.3,
        max_tokens: 500,
        stream: false,
      }),
    });
    if (!response.ok) {
      json(res, 200, { patch: null });
      return;
    }
    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || '';
    let patch = null;
    try {
      // LLM 可能返回 ```json ... ``` 包裹,先剥掉
      const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
      patch = JSON.parse(cleaned);
    } catch {
      patch = null;
    }
    json(res, 200, { patch });
  } catch (error) {
    json(res, 200, { patch: null });
  }
}
```

- [ ] **Step 2: 在 createServer 里挂路由**

`server/api-server.mjs` 的 createServer block(原 129 行附近)加一条:

```js
createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/api/health') {
    json(res, 200, { ok: true, model: MODEL });
    return;
  }
  if (req.method === 'POST' && req.url === '/api/tutor/chat') {
    await handleTutorChat(req, res);
    return;
  }
  if (req.method === 'POST' && req.url === '/api/tutor/profile_update') {
    await handleProfileUpdate(req, res);
    return;
  }
  serveStatic(req, res);
}).listen(PORT, () => {
  console.log(`math tutor server listening on ${PORT}`);
});
```

- [ ] **Step 3: 跑现有测试确认没破**

Run: `npx vitest run`
Expected: 全绿

- [ ] **Step 4: 本地手测 endpoint(可选,不阻塞)**

Run: `DEEPSEEK_API_KEY=$(cat .deepseek_key) node server/api-server.mjs &`
Run: `curl -s -X POST http://localhost:3010/api/tutor/profile_update -H 'Content-Type: application/json' -d '{"conceptId":"x/y/z","conceptTitle":"测试","messages":[{"role":"teacher","content":"a"},{"role":"student","content":"b"},{"role":"teacher","content":"c"},{"role":"student","content":"d"},{"role":"teacher","content":"e"},{"role":"student","content":"f"}],"currentProfile":{"version":1,"generalStrengths":[],"generalWeaknesses":[],"perConcept":{},"recentLog":[]}}'`
Expected: 返回 `{"patch": {...}}` 或 `{"patch": null}`

Run: `kill %1`(停掉后台 node)

- [ ] **Step 5: Commit**

```bash
git add server/api-server.mjs
git commit -m "feat(api): add /api/tutor/profile_update endpoint with JSON patch output"
```

---

## Task 9: TutorPanel 发请求时带 studentProfile

**Files:**
- Modify: `src/components/TutorPanel.tsx`

- [ ] **Step 1: 引入 loadProfile**

在 `src/components/TutorPanel.tsx` import 区:

```ts
import { loadProfile, saveProfile, mergeProfile, type ProfilePatch } from '../lib/studentProfile';
```

- [ ] **Step 2: 在 send() 里把 profile 加进 fetch body**

修改 `send()` 函数里调 `/api/tutor/chat` 的 body:

```ts
async function send() {
  const text = draft.trim();
  if (!text || isLoading) return;
  setError('');
  const nextMessages = [...messages, { role: 'teacher' as const, content: text, conceptId: currentId }];
  setMessages(nextMessages);
  setDraft('');
  setIsLoading(true);

  try {
    const snippets = collectTutorSnippets(subjects, currentId, text);
    const studentProfile = loadProfile();
    const response = await fetch('/api/tutor/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'child-teacher-ai-student',
        current: currentSnippet,
        snippets,
        studentProfile,     // ← 新增
        messages: [
          ...nextMessages.filter((message) => message.conceptId !== currentId).slice(-8),
          ...nextMessages.filter((message) => message.conceptId === currentId).slice(-8),
        ],
      }),
    });
    if (!response.ok) {
      throw new Error(`接口返回 ${response.status}`);
    }
    const data = await response.json() as { reply?: string };
    setMessages([...nextMessages, { role: 'student', content: data.reply?.trim() || '我还没想明白,请你换个问法引导我。', conceptId: currentId }]);
  } catch (err) {
    setError(err instanceof Error ? err.message : '小老师接口暂时不可用');
    setMessages(messages);
  } finally {
    setIsLoading(false);
  }
}
```

- [ ] **Step 3: 跑现有测试确认没破**

Run: `npx vitest run`
Expected: 全绿

- [ ] **Step 4: Commit**

```bash
git add src/components/TutorPanel.tsx
git commit -m "feat(tutor): pass studentProfile in chat request body"
```

---

## Task 10: TutorPanel 切换/清空时触发 profile_update

**Files:**
- Modify: `src/components/TutorPanel.tsx`

- [ ] **Step 1: 加 triggerProfileUpdate helper**

在 `TutorPanel` 组件外面(top-level)加一个 fire-and-forget 异步函数:

```ts
async function triggerProfileUpdate(args: {
  currentProfile: ReturnType<typeof loadProfile>;
  conceptId: string;
  conceptTitle: string;
  messages: Array<{ role: 'teacher' | 'student'; content: string }>;
}): Promise<void> {
  if (args.messages.length < 6) return;   // 信息量不足
  try {
    const response = await fetch('/api/tutor/profile_update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!response.ok) return;
    const data = await response.json() as { patch: ProfilePatch | null };
    if (!data.patch) return;
    const merged = mergeProfile(loadProfile(), data.patch);
    saveProfile(merged);
  } catch {
    // 静默失败:不影响主聊天
  }
}
```

- [ ] **Step 2: 在 clearThread 之前先 trigger update**

修改 `clearThread`:

```ts
function clearThread() {
  // 先把当前这段 thread 喂给 profile_update(fire-and-forget),再清
  const conceptMessages = messages
    .filter((m) => m.conceptId === currentId)
    .map((m) => ({ role: m.role, content: m.content }));
  void triggerProfileUpdate({
    currentProfile: loadProfile(),
    conceptId: currentId,
    conceptTitle: concept.title,
    messages: conceptMessages,
  });
  window.localStorage.removeItem(storageKey);
  setMessages(initialMessages);
  setDraft('');
  setError('');
}
```

- [ ] **Step 3: 在切换 concept 的 useEffect 里触发(用 ref 拿到上一次 concept 的 messages)**

在 TutorPanel 顶部加 ref + 在 useEffect 里 trigger:

```ts
import { useEffect, useMemo, useRef, useState } from 'react';

// ... 在 TutorPanel 内部:
const prevContextRef = useRef<{
  conceptId: string;
  conceptTitle: string;
  messages: Message[];
} | null>(null);

useEffect(() => {
  // 切换前: 把上一次的 concept thread 喂给 profile_update
  const prev = prevContextRef.current;
  if (prev && prev.conceptId !== currentId) {
    const prevMessages = prev.messages
      .filter((m) => m.conceptId === prev.conceptId)
      .map((m) => ({ role: m.role, content: m.content }));
    void triggerProfileUpdate({
      currentProfile: loadProfile(),
      conceptId: prev.conceptId,
      conceptTitle: prev.conceptTitle,
      messages: prevMessages,
    });
  }
  prevContextRef.current = { conceptId: currentId, conceptTitle: concept.title, messages };
}, [currentId, concept.title]);  // 注意: 不监听 messages,只在切换 concept 时触发

// 注: 上面 effect 用闭包捕获 messages 的旧值,可能不是 React 最新值。
// 用 useRef 时戳同步保证拿到 latest messages:
const messagesRef = useRef(messages);
useEffect(() => { messagesRef.current = messages; }, [messages]);
// 然后 effect 里把 prev.messages 换成读 messagesRef.current(在 prev 切换前的瞬间快照)
```

更简洁的写法(用 ref 同步 messages):

```ts
const messagesRef = useRef<Message[]>([]);
useEffect(() => { messagesRef.current = messages; }, [messages]);

const lastConceptRef = useRef<{ id: string; title: string } | null>(null);

useEffect(() => {
  const prev = lastConceptRef.current;
  if (prev && prev.id !== currentId) {
    const prevConceptMessages = messagesRef.current
      .filter((m) => m.conceptId === prev.id)
      .map((m) => ({ role: m.role, content: m.content }));
    void triggerProfileUpdate({
      currentProfile: loadProfile(),
      conceptId: prev.id,
      conceptTitle: prev.title,
      messages: prevConceptMessages,
    });
  }
  lastConceptRef.current = { id: currentId, title: concept.title };
}, [currentId, concept.title]);
```

把这一段加到 TutorPanel 现有 useEffect(`storageKey, currentId, initialMessages` 那个)**前面**,作为独立 effect。

- [ ] **Step 4: 加单元测试验证 trigger 调用形状**

`src/components/TutorPanel.test.tsx`(新建,如果不存在):

```tsx
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { TutorPanel } from './TutorPanel';
import { saveProfile, emptyProfile } from '../lib/studentProfile';
import type { Subject, Unit, Concept } from '../lib/types';

// 最小的 subject/unit/concept stub
const concept = {
  id: 'c1', title: '负数初步', goal: '认识负数', scenario: { text: '上海冬天 -3℃' },
  exercises: [{ id: 'q1', level: 'base', kind: 'choice', stem: '哪个是负数?', options: ['3','-3'], answerIndex: 1, explain: '' }],
  // 其它 Concept 必填字段按现有 types.ts 补齐
} as unknown as Concept;
const unit = { id: 'u1', title: '正负数', concepts: [concept] } as unknown as Unit;
const subject = { id: 'math', title: '数学', units: [unit] } as unknown as Subject;

describe('TutorPanel profile_update 触发', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  test('清空对话时,若消息 ≥ 6 条会调 /api/tutor/profile_update', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ patch: null }), { status: 200 }));
    // 预置一段足够长的对话
    localStorage.setItem('math-physics-ai-tutor:shared-thread', JSON.stringify([
      { role: 'student', content: 'a', conceptId: 'math/u1/c1' },
      { role: 'teacher', content: 'b', conceptId: 'math/u1/c1' },
      { role: 'student', content: 'c', conceptId: 'math/u1/c1' },
      { role: 'teacher', content: 'd', conceptId: 'math/u1/c1' },
      { role: 'student', content: 'e', conceptId: 'math/u1/c1' },
      { role: 'teacher', content: 'f', conceptId: 'math/u1/c1' },
    ]));

    render(<TutorPanel subject={subject} unit={unit} concept={concept} />);
    await userEvent.click(screen.getByRole('button', { name: '清空对话' }));

    // fire-and-forget 是异步的,等 tick
    await act(async () => { await Promise.resolve(); });

    const called = fetchMock.mock.calls.find((c) => String(c[0]).includes('/api/tutor/profile_update'));
    expect(called).toBeTruthy();
  });

  test('消息 < 6 条时不触发 profile_update', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ patch: null }), { status: 200 }));
    saveProfile(emptyProfile());

    render(<TutorPanel subject={subject} unit={unit} concept={concept} />);
    // 只有 initial 一条 student message,< 6
    await userEvent.click(screen.getByRole('button', { name: '清空对话' }));
    await act(async () => { await Promise.resolve(); });

    const called = fetchMock.mock.calls.find((c) => String(c[0]).includes('/api/tutor/profile_update'));
    expect(called).toBeFalsy();
  });
});
```

- [ ] **Step 5: 跑测试看绿**

Run: `npx vitest run src/components/TutorPanel.test.tsx`
Expected: PASS, 2 tests

Run: `npx vitest run`
Expected: 全绿

- [ ] **Step 6: Commit**

```bash
git add src/components/TutorPanel.tsx src/components/TutorPanel.test.tsx
git commit -m "feat(tutor): trigger profile_update on clear/concept-switch (fire-and-forget)"
```

---

## Task 11: 全量验证 + 部署到腾讯云 + 推 GitHub

**Files:** 无新建,跑命令 + 部署。

- [ ] **Step 1: tsc + 全量测试 + build**

Run: `cd "/mnt/sda1/分析数据归档/08_数学课纲" && npx tsc --noEmit && npx vitest run --reporter=dot && npm run build`
Expected:
- tsc: 0 errors
- vitest: 全绿,测试数 ≥ 351(原 334 + profile 17 + buildPrompt 7 + TutorPanel 2 = 360 左右)
- build: 成功,JS 体积 ~2.5 MB / gzip ~ 800 KB

- [ ] **Step 2: 重打 math-tutor-dist.tgz**

Run:
```bash
cd "/mnt/sda1/分析数据归档/08_数学课纲"
rm -f math-tutor-dist.tgz
tar -czf math-tutor-dist.tgz dist server/api-server.mjs server/tutor-agent-test.mjs package.json
ls -lh math-tutor-dist.tgz
```
Expected: tgz 文件 ~800 KB,包含 dist/、server/、package.json

- [ ] **Step 3: 部署到腾讯云**

Run: `cd "/mnt/sda1/分析数据归档/08_数学课纲" && python3 deploy_tencent.py`
Expected: 输出 "Done: http://111.229.114.222/",systemd 服务重启成功

- [ ] **Step 4: 远端 endpoint smoke test**

Run:
```bash
echo "=== /api/health ===" && curl -sS http://111.229.114.222/api/health
echo "=== /api/tutor/chat 含 profile ===" && curl -sS -X POST http://111.229.114.222/api/tutor/chat \
  -H 'Content-Type: application/json' \
  -d '{"current":{"id":"math/u1/c1","subjectTitle":"数学","unitTitle":"正负数","conceptTitle":"为什么要有负数","text":"负数表示低于 0 的数"},"snippets":[],"messages":[],"studentProfile":{"version":1,"generalStrengths":["会举例"],"generalWeaknesses":[],"perConcept":{},"recentLog":[]}}'
echo "=== /api/tutor/profile_update ===" && curl -sS -X POST http://111.229.114.222/api/tutor/profile_update \
  -H 'Content-Type: application/json' \
  -d '{"conceptId":"math/u1/c1","conceptTitle":"负数","messages":[{"role":"teacher","content":"负数就是小于零的数"},{"role":"student","content":"那 -5 的相反是哪个数?"},{"role":"teacher","content":"5"},{"role":"student","content":"对!那 0 的相反呢?"},{"role":"teacher","content":"还是 0"},{"role":"student","content":"明白了"}],"currentProfile":{"version":1,"generalStrengths":[],"generalWeaknesses":[],"perConcept":{},"recentLog":[]}}'
```
Expected:
- /api/health 返回 `{"ok":true,"model":"deepseek-v4-flash"}`
- /api/tutor/chat 返回 `{"reply":"..."}`(中文 AI 学生发言)
- /api/tutor/profile_update 返回 `{"patch": {...}}` 或 `{"patch": null}`

- [ ] **Step 5: 推 GitHub**

Run: `git push origin main`
Expected: 几个新 commit 被推上去,GitHub Pages workflow 自动触发(GitHub Pages 上 API 不工作,但前端代码会上线,后续可切到自己的域名 + API)

- [ ] **Step 6: 更新 memory**

Edit `/home/tctianna/.claude/projects/-mnt-sda1--------08-----/memory/math-tutor-app.md`,在末尾加一段:

```markdown
**2026-05-18 强化版 AI 学生 agent 上线**(腾讯云 + GitHub):
- 7 条诱导策略菜单(装糊涂/故意答错/反例/生活类比/跨概念/要求举例/要求画或写),LLM 自选,不再只有"为什么"。
- 孩子画像 + 跨节记忆:localStorage 存 `math-tutor-student-profile-v1`,schema 含 generalStrengths/Weaknesses/perConcept/recentLog,有 cap 防膨胀。
- 新 endpoint `/api/tutor/profile_update`:孩子切换概念或清空对话时,LLM 输出 patch,merge 进 localStorage。fire-and-forget,失败不影响主聊天。
- spec 在 `docs/superpowers/specs/2026-05-18-ai-student-agent-design.md`,plan 在 `docs/superpowers/plans/2026-05-18-ai-student-agent.md`。
- 不做(YAGNI):多模态、AI 主动行为、多角色拆分、服务端账号系统。
```

---

## Self-Review

走查 spec → plan 覆盖:

**Spec § 1.1 7 条策略** → Task 6 ✓
**Spec § 1.2 写进 system message** → Task 6 ✓
**Spec § 1.3 兼容现有约束** → Task 6 step 3 测试 ✓
**Spec § 2.1 数据结构 + emptyProfile** → Task 1 ✓
**Spec § 2.2 Cap 应用** → Task 3 ✓
**Spec § 2.3 更新时机(切换/清空,< 6 条跳过)** → Task 10 (triggerProfileUpdate 内部 < 6 判断) ✓
**Spec § 2.4 新 endpoint /profile_update** → Task 8 ✓
**Spec § 2.5 注入 system prompt** → Task 7 ✓
**Spec § 2.6 Schema 校验兜底** → Task 2 (loadProfile)、Task 4 (mergeProfile)、Task 8 (handleProfileUpdate 的 try/catch) ✓
**Spec § 3 改动范围** → Task 1-10 文件清单一致 ✓
**Spec § 4 测试** → Task 1-10 每步 TDD ✓
**Spec § 5 部署** → Task 11 ✓
**Spec § 6 风险兜底** → handle*Update 的 try/catch、JSON.parse 双层、mergeProfile schema 校验都覆盖了 ✓
**Spec § 7 验收标准** → Task 11 验证步骤覆盖 ✓

**Placeholder 扫描**:没有 TBD / TODO / "appropriate" / "similar to" / 空 step。

**Type 一致性**:
- `StudentProfile` / `ProfilePatch` 类型签名在 Task 1/4 定义,Task 7/9/10 使用一致。
- `loadProfile/saveProfile/mergeProfile/trimProfile` 函数名贯穿全程一致。
- `buildPrompt(payload)` 在 Task 5/6/7 使用一致的 payload shape(加 `studentProfile` 可选字段)。

无修复必要。Plan 完整。
