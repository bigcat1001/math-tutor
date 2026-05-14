import { render, screen, fireEvent } from '@testing-library/react';

import { InverseFunctionPlotter } from './InverseFunctionPlotter';

it('renders with initial k', () => {
  render(<InverseFunctionPlotter initialK={2} />);
  expect(screen.getByTestId('inverse-function-plotter')).toBeInTheDocument();
});

it('updates k via slider', () => {
  render(<InverseFunctionPlotter initialK={2} />);
  fireEvent.change(screen.getByLabelText('k'), { target: { value: '-3' } });
  expect(screen.getByTestId('k-value')).toHaveTextContent('-3');
});

it('shows quadrant info', () => {
  render(<InverseFunctionPlotter initialK={2} />);
  expect(screen.getByTestId('quadrant-info')).toHaveTextContent(/第一.*第三/);
});
