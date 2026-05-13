import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UnitTabs } from './UnitTabs';
import type { Unit } from '../lib/types';

const u = (id: string, title: string): Unit => ({ id, title, intro: '', concepts: [] });
const units: Unit[] = [u('a', '正负数初步'), u('b', '几何小实践(面积)')];

test('列出每个单元一个 tab', () => {
  render(<UnitTabs units={units} currentId="a" onSelect={() => {}} />);
  expect(screen.getByRole('button', { name: '正负数初步' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '几何小实践(面积)' })).toBeInTheDocument();
});

test('当前 tab 加 current 类', () => {
  render(<UnitTabs units={units} currentId="b" onSelect={() => {}} />);
  expect(screen.getByRole('button', { name: '几何小实践(面积)' })).toHaveClass('current');
  expect(screen.getByRole('button', { name: '正负数初步' })).not.toHaveClass('current');
});

test('点击非当前 tab 触发 onSelect 带该 unit id', async () => {
  const onSelect = vi.fn();
  render(<UnitTabs units={units} currentId="a" onSelect={onSelect} />);
  await userEvent.click(screen.getByRole('button', { name: '几何小实践(面积)' }));
  expect(onSelect).toHaveBeenCalledWith('b');
});
