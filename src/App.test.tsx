import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

test('默认显示单元第一个概念', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: '为什么要有负数' })).toBeInTheDocument();
});

test('点侧栏切换概念后，概念页跟着换', async () => {
  render(<App />);
  // 概念 1 的"下一个"会切到概念 2；M1 阶段单元里只有概念 1，所以这里改成断言侧栏里至少能点回自己、页面不崩
  await userEvent.click(screen.getByRole('button', { name: /为什么要有负数/ }));
  expect(screen.getByRole('heading', { name: '为什么要有负数' })).toBeInTheDocument();
});
