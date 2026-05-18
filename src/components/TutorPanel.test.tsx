import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { TutorPanel } from './TutorPanel';
import { saveProfile, emptyProfile } from '../lib/studentProfile';
import type { Subject, Unit, Concept } from '../lib/types';

const concept = {
  id: 'c1',
  title: '负数初步',
  goal: '认识负数',
  scenario: { text: '上海冬天 -3℃' },
  explain: [],
  demo: { intro: '演示', widget: { kind: 'numberLine', min: -5, max: 5, step: 1 } },
  exercises: [
    {
      id: 'q1',
      level: 'base',
      kind: 'choice',
      stem: '哪个是负数?',
      options: ['3', '-3'],
      answerIndex: 1,
      explain: '',
    },
  ],
  reflectPrompt: '你能举一个生活中的负数例子吗？',
} as unknown as Concept;

const unit = { id: 'u1', title: '正负数', intro: '', concepts: [concept] } as unknown as Unit;
const subject = {
  id: 'math',
  title: '数学',
  emoji: '📐',
  course: { id: 'math', title: '数学', units: [unit] },
  units: [unit],
} as unknown as Subject;

describe('TutorPanel profile_update 触发', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  test('清空对话时,若消息 ≥ 6 条会调 /api/tutor/profile_update', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ patch: null }), { status: 200 }));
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
    await act(async () => { await Promise.resolve(); });

    const called = fetchMock.mock.calls.find((c) => String(c[0]).includes('/api/tutor/profile_update'));
    expect(called).toBeTruthy();
  });

  test('消息 < 6 条时不触发 profile_update', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ patch: null }), { status: 200 }));
    saveProfile(emptyProfile());

    render(<TutorPanel subject={subject} unit={unit} concept={concept} />);
    await userEvent.click(screen.getByRole('button', { name: '清空对话' }));
    await act(async () => { await Promise.resolve(); });

    const called = fetchMock.mock.calls.find((c) => String(c[0]).includes('/api/tutor/profile_update'));
    expect(called).toBeFalsy();
  });
});
