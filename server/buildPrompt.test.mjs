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
