import { render, screen } from '@testing-library/react';

import { CoordinateMini } from './CoordinateMini';

const pts = [
  { x: 2, y: 3, label: 'A' },
  { x: -1, y: -2, label: 'B', color: '#1e88e5' },
];

it('renders coordinate mini', () => {
  render(<CoordinateMini points={pts} />);
  expect(screen.getByTestId('coordinate-mini')).toBeInTheDocument();
});

it('shows point labels', () => {
  render(<CoordinateMini points={pts} />);
  expect(screen.getByText('A')).toBeInTheDocument();
  expect(screen.getByText('B')).toBeInTheDocument();
});

it('renders without points', () => {
  render(<CoordinateMini points={[]} />);
  expect(screen.getByTestId('coordinate-mini')).toBeInTheDocument();
});
