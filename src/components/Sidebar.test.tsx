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
