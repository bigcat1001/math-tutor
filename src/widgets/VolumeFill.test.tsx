import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VolumeFill } from './VolumeFill';

test('显示容器尺寸和总体积', () => {
  render(<VolumeFill container={{ length: 4, width: 3, height: 2 }} fillType="water" unit="cm" />);
  expect(screen.getByText(/24/)).toBeInTheDocument();
});

test('点"注满"切到 phase=filled', async () => {
  render(<VolumeFill container={{ length: 2, width: 2, height: 2 }} fillType="water" />);
  await userEvent.click(screen.getByRole('button', { name: /注满|▶/ }));
  expect(screen.getByTestId('volume-fill')).toHaveAttribute('data-phase', 'filled');
});

test('data-testid="volume-fill"', () => {
  render(<VolumeFill container={{ length: 2, width: 2, height: 2 }} fillType="cubes" />);
  expect(screen.getByTestId('volume-fill')).toBeInTheDocument();
});
