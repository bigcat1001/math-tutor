import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Spinner } from './Spinner';

const sectors = [
  { label: '红', color: '#e74c3c', weight: 1 },
  { label: '蓝', color: '#3498db', weight: 1 },
  { label: '绿', color: '#2ecc71', weight: 1 },
  { label: '黄', color: '#f1c40f', weight: 1 },
];

test('显示所有扇区 label', () => {
  render(<Spinner sectors={sectors} />);
  expect(screen.getByText('红')).toBeInTheDocument();
  expect(screen.getByText('绿')).toBeInTheDocument();
});

test('点"转 1 次"后,总次数 +1', async () => {
  render(<Spinner sectors={sectors} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /转 1 次/ }));
  expect(screen.getByTestId('spinner-total')).toHaveTextContent('1');
});

test('点"转 10 次"后,总次数 +10', async () => {
  render(<Spinner sectors={sectors} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /转 10 次/ }));
  expect(screen.getByTestId('spinner-total')).toHaveTextContent('10');
});

test('注入 random=0 → 总是落到第一个扇区(红)', async () => {
  render(<Spinner sectors={sectors} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /转 10 次/ }));
  expect(screen.getByTestId('spinner-count-红')).toHaveTextContent('10');
  expect(screen.getByTestId('spinner-count-蓝')).toHaveTextContent('0');
});

test('⟲ 重头清零', async () => {
  render(<Spinner sectors={sectors} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /转 10 次/ }));
  await userEvent.click(screen.getByRole('button', { name: /⟲|重头/ }));
  expect(screen.getByTestId('spinner-total')).toHaveTextContent('0');
});

test('data-testid="spinner"', () => {
  render(<Spinner sectors={sectors} />);
  expect(screen.getByTestId('spinner')).toBeInTheDocument();
});
