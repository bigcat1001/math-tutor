import { render, screen, fireEvent } from '@testing-library/react';
import { PressureColumn } from './PressureColumn';

it('renders pressure column widget', () => {
  render(<PressureColumn maxDepth={100} liquidDensity={1} />);
  expect(screen.getByTestId('pressure-column')).toBeInTheDocument();
});

it('displays pressure formula', () => {
  render(<PressureColumn maxDepth={100} liquidDensity={1} />);
  expect(screen.getByTestId('formula-display')).toHaveTextContent('P = ρgh');
});

it('updates pressure when depth slider changes', () => {
  render(<PressureColumn maxDepth={100} liquidDensity={1} />);
  const slider = screen.getByTestId('slider-depth');

  // Set depth to 0 → pressure should be 0
  fireEvent.change(slider, { target: { value: '0' } });
  expect(screen.getByTestId('pressure-display')).toHaveTextContent('0.0 Pa');

  // Set depth to 100cm = 1m → P = 1000 * 9.8 * 1 = 9800 Pa
  fireEvent.change(slider, { target: { value: '100' } });
  expect(screen.getByTestId('pressure-display')).toHaveTextContent('9800');
});
