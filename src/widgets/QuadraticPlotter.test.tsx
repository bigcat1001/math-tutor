import { render, screen, fireEvent } from '@testing-library/react';

import { QuadraticPlotter } from './QuadraticPlotter';

it('renders with a, b, c', () => {
  render(<QuadraticPlotter a={1} b={0} c={0} />);
  expect(screen.getByTestId('quadratic-plotter')).toBeInTheDocument();
});

it('shows function expression', () => {
  render(<QuadraticPlotter a={1} b={-2} c={3} />);
  expect(screen.getByText(/y\s*=/)).toBeInTheDocument();
});

it('updates a via slider', () => {
  render(<QuadraticPlotter a={1} b={0} c={0} />);
  fireEvent.change(screen.getByLabelText('a'), { target: { value: '-1' } });
  expect(screen.getByTestId('a-value')).toHaveTextContent('-1');
});
