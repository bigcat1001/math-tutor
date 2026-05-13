import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShapeMorph } from './ShapeMorph';

test('parallelogramToRect:初始显示 ▶ "看怎么变"按钮和"重新放一遍"按钮', () => {
  render(<ShapeMorph mode="parallelogramToRect" base={160} height={80} slant={40} labelBase="5 cm" labelHeight="3 cm" />);
  expect(screen.getByRole('button', { name: /看怎么变|▶/ })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /重新放一遍|⟲|重置/ })).toBeInTheDocument();
});

test('parallelogramToRect:点 ▶ 后 data-phase 切到 final', async () => {
  render(<ShapeMorph mode="parallelogramToRect" base={160} height={80} slant={40} />);
  const root = screen.getByTestId('shape-morph');
  expect(root).toHaveAttribute('data-phase', 'initial');
  await userEvent.click(screen.getByRole('button', { name: /看怎么变|▶/ }));
  expect(root).toHaveAttribute('data-phase', 'final');
});

test('parallelogramToRect:点 ⟲ 后回到 initial', async () => {
  render(<ShapeMorph mode="parallelogramToRect" base={160} height={80} slant={40} />);
  await userEvent.click(screen.getByRole('button', { name: /看怎么变|▶/ }));
  await userEvent.click(screen.getByRole('button', { name: /重新放一遍|⟲|重置/ }));
  expect(screen.getByTestId('shape-morph')).toHaveAttribute('data-phase', 'initial');
});

test('parallelogramToRect:final 状态显示公式文字', async () => {
  render(<ShapeMorph mode="parallelogramToRect" base={160} height={80} slant={40} labelBase="5 cm" labelHeight="3 cm" />);
  await userEvent.click(screen.getByRole('button', { name: /看怎么变|▶/ }));
  expect(screen.getByText(/底\s*×\s*高/)).toBeInTheDocument();
});

test('triangleDoubled:final 状态显示"÷ 2"', async () => {
  render(<ShapeMorph mode="triangleDoubled" base={120} height={80} />);
  await userEvent.click(screen.getByRole('button', { name: /看怎么变|▶/ }));
  expect(screen.getByText(/÷\s*2/)).toBeInTheDocument();
});

test('trapezoidDoubled:final 状态显示"上底"和"下底"', async () => {
  render(<ShapeMorph mode="trapezoidDoubled" base={140} height={80} topBase={80} />);
  await userEvent.click(screen.getByRole('button', { name: /看怎么变|▶/ }));
  expect(screen.getByText(/上底.*下底|上底\s*\+\s*下底/)).toBeInTheDocument();
});
