import { render, screen } from '@testing-library/react';
import { ForceVectors } from './ForceVectors';

const twoForces = [
  { dx: 30, dy: 0, label: 'F1', color: '#e53935' },
  { dx: 0, dy: 20, label: 'F2', color: '#1e88e5' },
];

it('renders force vectors widget', () => {
  render(<ForceVectors forces={twoForces} />);
  expect(screen.getByTestId('force-vectors')).toBeInTheDocument();
});

it('shows all force labels', () => {
  render(<ForceVectors forces={twoForces} />);
  expect(screen.getByText('F1')).toBeInTheDocument();
  expect(screen.getByText('F2')).toBeInTheDocument();
});

it('computes and displays resultant force correctly', () => {
  render(<ForceVectors forces={twoForces} />);
  // resultant: (30, 20), magnitude ~36.1
  const display = screen.getByTestId('resultant-display');
  expect(display).toHaveTextContent('30.0');
  expect(display).toHaveTextContent('20.0');
});
