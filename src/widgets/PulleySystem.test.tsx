import { render, screen, fireEvent } from '@testing-library/react';
import { PulleySystem } from './PulleySystem';

it('renders pulley system widget', () => {
  render(<PulleySystem mode="fixed" loadMass={20} />);
  expect(screen.getByTestId('pulley-system')).toBeInTheDocument();
});

it('switches mode when clicking mode buttons', () => {
  render(<PulleySystem mode="fixed" loadMass={20} />);
  fireEvent.click(screen.getByTestId('mode-btn-movable'));
  expect(screen.getByText('动滑轮')).toBeInTheDocument();
});

it('computes pull force correctly for each mode', () => {
  render(<PulleySystem mode="fixed" loadMass={20} />);
  // fixed: F = 20*10 = 200N
  expect(screen.getByTestId('pull-force-display')).toHaveTextContent('200');

  // Switch to movable via button: F = 200/2 = 100N
  fireEvent.click(screen.getByTestId('mode-btn-movable'));
  expect(screen.getByTestId('pull-force-display')).toHaveTextContent('100');

  // Switch to compound via button: F = 200/4 = 50N
  fireEvent.click(screen.getByTestId('mode-btn-compound'));
  expect(screen.getByTestId('pull-force-display')).toHaveTextContent('50');
});
