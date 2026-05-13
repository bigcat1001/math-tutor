import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DiceRoller } from './DiceRoller';

test('显示骰子(初始未投)', () => {
  render(<DiceRoller faces={6} />);
  expect(screen.getByTestId('dice-roller')).toBeInTheDocument();
});

test('点"投 1 次"后,总次数 +1', async () => {
  render(<DiceRoller faces={6} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /投 1 次/ }));
  expect(screen.getByTestId('dice-total')).toHaveTextContent('1');
});

test('注入 random=0 → 总是投出 1', async () => {
  render(<DiceRoller faces={6} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /投 10 次/ }));
  expect(screen.getByTestId('dice-count-1')).toHaveTextContent('10');
});

test('⟲ 重头清零', async () => {
  render(<DiceRoller faces={6} _random={() => 0} />);
  await userEvent.click(screen.getByRole('button', { name: /投 10 次/ }));
  await userEvent.click(screen.getByRole('button', { name: /⟲|重头/ }));
  expect(screen.getByTestId('dice-total')).toHaveTextContent('0');
});
