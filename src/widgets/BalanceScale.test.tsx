import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BalanceScale } from './BalanceScale';

const propsBasic = {
  initialLeftXs: 1,
  initialLeftNum: 5,
  initialRightXs: 0,
  initialRightNum: 12,
  ops: [
    { label: '两边同减 5', type: 'subtract' as const, value: 5 },
    { label: '两边同加 3', type: 'add' as const, value: 3 },
  ],
};

test('初始显示当前等式', () => {
  render(<BalanceScale {...propsBasic} />);
  expect(screen.getByTestId('balance-scale-eq')).toHaveTextContent(/x\s*\+\s*5\s*=\s*12/);
});

test('点"两边同减 5"后 → x = 7', async () => {
  render(<BalanceScale {...propsBasic} />);
  await userEvent.click(screen.getByRole('button', { name: /两边同减 5/ }));
  expect(screen.getByTestId('balance-scale-eq')).toHaveTextContent(/^\s*x\s*=\s*7\s*$/);
});

test('点 ⟲ 重置回初始等式', async () => {
  render(<BalanceScale {...propsBasic} />);
  await userEvent.click(screen.getByRole('button', { name: /两边同减 5/ }));
  await userEvent.click(screen.getByRole('button', { name: /⟲|重置/ }));
  expect(screen.getByTestId('balance-scale-eq')).toHaveTextContent(/x\s*\+\s*5\s*=\s*12/);
});

test('有 data-testid="balance-scale"', () => {
  render(<BalanceScale {...propsBasic} />);
  expect(screen.getByTestId('balance-scale')).toBeInTheDocument();
});
