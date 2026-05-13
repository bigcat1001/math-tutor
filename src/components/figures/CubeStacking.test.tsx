import { render, screen } from '@testing-library/react';
import { CubeStacking } from './CubeStacking';

test('显示 rows × cols × layers = total 公式', () => {
  render(<CubeStacking rows={3} cols={2} layers={2} unit="cm" />);
  expect(screen.getByText(/3\s*×\s*2\s*×\s*2.*=.*12/)).toBeInTheDocument();
});

test('data-testid="figure-cubeStacking"', () => {
  render(<CubeStacking rows={2} cols={2} layers={2} unit="cm" />);
  expect(screen.getByTestId('figure-cubeStacking')).toBeInTheDocument();
});
