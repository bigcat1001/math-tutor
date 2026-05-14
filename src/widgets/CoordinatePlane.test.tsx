import { render, screen } from '@testing-library/react';

import { CoordinatePlane } from './CoordinatePlane';

const baseProps = {
  xMin: -5, xMax: 5, yMin: -5, yMax: 5,
  points: [{ x: 2, y: 3, label: 'A' }, { x: -1, y: -2, label: 'B' }],
  showGrid: true, showAxes: true,
};

it('renders coordinate plane', () => {
  render(<CoordinatePlane {...baseProps} />);
  expect(screen.getByTestId('coordinate-plane')).toBeInTheDocument();
});

it('shows all points', () => {
  render(<CoordinatePlane {...baseProps} />);
  expect(screen.getByText('A')).toBeInTheDocument();
  expect(screen.getByText('B')).toBeInTheDocument();
});

it('renders grid when showGrid is true', () => {
  render(<CoordinatePlane {...baseProps} />);
  expect(screen.getByTestId('grid')).toBeInTheDocument();
});
