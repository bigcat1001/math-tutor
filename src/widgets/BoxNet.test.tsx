import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BoxNet } from './BoxNet';

test('显示 6 个面 + 总表面积', () => {
  render(<BoxNet length={4} width={3} height={2} unit="cm" />);
  // 6 个面尺寸:2 × (lw + lh + wh) = 2 × (12 + 8 + 6) = 52
  expect(screen.getByText(/52/)).toBeInTheDocument();
});

test('点 ▶ "折起来" 切换到 folded phase', async () => {
  render(<BoxNet length={3} width={2} height={2} />);
  await userEvent.click(screen.getByRole('button', { name: /折起来|▶/ }));
  expect(screen.getByTestId('box-net')).toHaveAttribute('data-phase', 'folded');
});

test('data-testid="box-net"', () => {
  render(<BoxNet length={2} width={2} height={2} />);
  expect(screen.getByTestId('box-net')).toBeInTheDocument();
});
