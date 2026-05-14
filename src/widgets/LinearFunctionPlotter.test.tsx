import { render, screen, fireEvent } from '@testing-library/react';

import { LinearFunctionPlotter } from './LinearFunctionPlotter';

it('renders with initial k and b', () => {
  render(<LinearFunctionPlotter initialK={1} initialB={0} />);
  expect(screen.getByTestId('linear-function-plotter')).toBeInTheDocument();
  expect(screen.getByTestId('k-value')).toHaveTextContent('1');
  expect(screen.getByTestId('b-value')).toHaveTextContent('0');
});

it('updates k via slider', () => {
  render(<LinearFunctionPlotter initialK={1} initialB={0} />);
  fireEvent.change(screen.getByLabelText('k'), { target: { value: '2' } });
  expect(screen.getByTestId('k-value')).toHaveTextContent('2');
});

it('updates b via slider', () => {
  render(<LinearFunctionPlotter initialK={1} initialB={0} />);
  fireEvent.change(screen.getByLabelText('b'), { target: { value: '3' } });
  expect(screen.getByTestId('b-value')).toHaveTextContent('3');
});
