import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JourneyAnimator } from './JourneyAnimator';

const props = {
  mode: 'meeting' as const,
  carA: { name: '小红', startX: 0, speed: 4, direction: 1 as const },
  carB: { name: '小明', startX: 20, speed: 1, direction: -1 as const },
  durationSec: 4,
  trackLength: 24,
  unit: '千米',
};

test('显示两小车名字', () => {
  render(<JourneyAnimator {...props} />);
  expect(screen.getByText('小红')).toBeInTheDocument();
  expect(screen.getByText('小明')).toBeInTheDocument();
});

test('点 ▶ 播放 → phase=playing', async () => {
  render(<JourneyAnimator {...props} />);
  await userEvent.click(screen.getByRole('button', { name: /▶|播放/ }));
  expect(screen.getByTestId('journey-animator')).toHaveAttribute('data-phase', 'playing');
});

test('data-testid="journey-animator"', () => {
  render(<JourneyAnimator {...props} />);
  expect(screen.getByTestId('journey-animator')).toBeInTheDocument();
});
