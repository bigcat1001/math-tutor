import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EquationSteps } from './EquationSteps';

const steps = [
  { equation: 'x + 5 = 12', note: '原方程' },
  { equation: 'x + 5 - 5 = 12 - 5', note: '两边同时减 5' },
  { equation: 'x = 7', note: '化简' },
];

test('初始只显示第一步', () => {
  render(<EquationSteps steps={steps} />);
  expect(screen.getByText('x + 5 = 12')).toBeInTheDocument();
  expect(screen.queryByText('x = 7')).toBeNull();
});

test('点"下一步"展开下一步', async () => {
  render(<EquationSteps steps={steps} />);
  await userEvent.click(screen.getByRole('button', { name: /下一步/ }));
  expect(screen.getByText(/x \+ 5 - 5/)).toBeInTheDocument();
});

test('全部展开后显示完成 ✓', async () => {
  render(<EquationSteps steps={steps} />);
  await userEvent.click(screen.getByRole('button', { name: /下一步/ }));
  await userEvent.click(screen.getByRole('button', { name: /下一步/ }));
  expect(screen.getByText('x = 7')).toBeInTheDocument();
  expect(screen.getByText(/✓|完成/)).toBeInTheDocument();
});

test('点 ⟲ 回到只显示第一步', async () => {
  render(<EquationSteps steps={steps} />);
  await userEvent.click(screen.getByRole('button', { name: /下一步/ }));
  await userEvent.click(screen.getByRole('button', { name: /⟲|重头/ }));
  expect(screen.queryByText(/x \+ 5 - 5/)).toBeNull();
});

test('有 data-testid="equation-steps"', () => {
  render(<EquationSteps steps={steps} />);
  expect(screen.getByTestId('equation-steps')).toBeInTheDocument();
});
