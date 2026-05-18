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

describe('buildPrompt 注入 studentProfile', () => {
  const baseCurrent = {
    id: 'math/u1/c1',
    subjectTitle: '数学', unitTitle: '正负数', conceptTitle: '为什么要有负数',
    text: '资料文本',
  };

  test('没传 studentProfile 时,system message 不包含画像段', () => {
    const messages = buildPrompt({ current: baseCurrent, snippets: [], messages: [] });
    const system = messages.find((m) => m.role === 'system');
    expect(system.content).not.toMatch(/累积观察|强项|弱点/);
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

  test('残缺 studentProfile (只有 version 没有 arrays) 不 throw', () => {
    expect(() => {
      buildPrompt({
        current: baseCurrent,
        snippets: [],
        messages: [],
        studentProfile: { version: 1 },
      });
    }).not.toThrow();
  });
});
