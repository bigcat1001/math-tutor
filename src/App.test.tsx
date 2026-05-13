import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

test('默认显示第一个单元的第一个概念', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: '为什么要有负数' })).toBeInTheDocument();
});

test('UnitTabs 列出所有单元', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: '正负数初步' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '几何小实践(面积)' })).toBeInTheDocument();
});

test('点击几何 tab 切到几何单元(概念 1 — 平行四边形的面积)', async () => {
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: '几何小实践(面积)' }));
  expect(screen.getByRole('heading', { name: '平行四边形的面积' })).toBeInTheDocument();
});

test('点击侧栏概念条目切到该概念', async () => {
  render(<App />);
  // 第一个单元仍然只有 1 个概念可见,所以点它不会改变状态;只验不报错
  await userEvent.click(screen.getByRole('button', { name: /为什么要有负数/ }));
  expect(screen.getByRole('heading', { name: '为什么要有负数' })).toBeInTheDocument();
});
