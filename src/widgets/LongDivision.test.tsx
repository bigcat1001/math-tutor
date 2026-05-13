import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LongDivision } from './LongDivision';

test('初始显示被除数 / 除数', () => {
  render(<LongDivision dividend={1} divisor={3} maxDigits={4} />);
  expect(screen.getByText(/1\s*÷\s*3/)).toBeInTheDocument();
});

test('点"下一位"展开除法,显示当前商', async () => {
  render(<LongDivision dividend={1} divisor={3} maxDigits={4} />);
  await userEvent.click(screen.getByRole('button', { name: /下一位|▶/ }));
  // 第一位商:0(整数部分)
  expect(screen.getByTestId('long-division-quotient')).toHaveTextContent(/0\./);
});

test('1÷3 展开到底:发现循环', async () => {
  render(<LongDivision dividend={1} divisor={3} maxDigits={6} />);
  // 多点几次"下一位"
  const next = screen.getByRole('button', { name: /下一位|▶/ });
  for (let i = 0; i < 4; i++) await userEvent.click(next);
  // 应该出现"循环"提示
  expect(screen.getByText(/循环/)).toBeInTheDocument();
});

test('重头按钮重置', async () => {
  render(<LongDivision dividend={1} divisor={3} maxDigits={4} />);
  await userEvent.click(screen.getByRole('button', { name: /下一位|▶/ }));
  await userEvent.click(screen.getByRole('button', { name: /重头|⟲/ }));
  expect(screen.getByTestId('long-division-quotient')).toHaveTextContent(/^0\.$|^$/);
});

test('data-testid="long-division"', () => {
  render(<LongDivision dividend={1} divisor={3} maxDigits={4} />);
  expect(screen.getByTestId('long-division')).toBeInTheDocument();
});
