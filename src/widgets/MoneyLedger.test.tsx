import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MoneyLedger } from './MoneyLedger';

const props = { start: 20, actions: [
  { label: '＋50 妈妈给的零花钱', delta: 50 },
  { label: '－80 买文具', delta: -80 },
] };

test('显示初始余额', () => {
  render(<MoneyLedger {...props} />);
  expect(screen.getByTestId('balance')).toHaveTextContent('20');
});

test('点击动作按钮，余额累加', async () => {
  render(<MoneyLedger {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '＋50 妈妈给的零花钱' }));
  expect(screen.getByTestId('balance')).toHaveTextContent('70');
});

test('余额变负时加 negative 类', async () => {
  render(<MoneyLedger {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '－80 买文具' }));
  expect(screen.getByTestId('balance')).toHaveTextContent('-60');
  expect(screen.getByTestId('balance')).toHaveClass('negative');
});

test('重置按钮把余额还原', async () => {
  render(<MoneyLedger {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '－80 买文具' }));
  await userEvent.click(screen.getByRole('button', { name: '重置' }));
  expect(screen.getByTestId('balance')).toHaveTextContent('20');
  expect(screen.getByTestId('balance')).not.toHaveClass('negative');
});
