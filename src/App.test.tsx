import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

test('默认显示单元第一个概念', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: '为什么要有负数' })).toBeInTheDocument();
});

test('侧栏列出全部 5 个概念，点"下一个"切到概念 2', async () => {
  render(<App />);

  // 侧栏里应该有全部 5 个概念的按钮
  const expectedTitles = [
    '为什么要有负数',
    '正负数的读写',
    '数轴上的正负数',
    '比较大小',
    '用正负数表示生活中的量',
  ];
  for (const title of expectedTitles) {
    expect(screen.getByRole('button', { name: new RegExp(title) })).toBeInTheDocument();
  }

  // 点"下一个 →"切到概念 2
  await userEvent.click(screen.getByRole('button', { name: /下一个/ }));
  expect(screen.getByRole('heading', { name: '正负数的读写' })).toBeInTheDocument();
});
