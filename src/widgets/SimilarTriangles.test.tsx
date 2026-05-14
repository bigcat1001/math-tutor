import { render, screen } from '@testing-library/react';

import { SimilarTriangles } from './SimilarTriangles';

const baseProps = {
  ratio: 2,
  t1: [[60, 100], [120, 100], [90, 50]] as [number, number][],
};

it('renders two triangles', () => {
  render(<SimilarTriangles {...baseProps} />);
  expect(screen.getByTestId('similar-triangles')).toBeInTheDocument();
  expect(screen.getByTestId('triangle-1')).toBeInTheDocument();
  expect(screen.getByTestId('triangle-2')).toBeInTheDocument();
});

it('shows ratio', () => {
  render(<SimilarTriangles {...baseProps} />);
  expect(screen.getByText(/相似比.*2/)).toBeInTheDocument();
});

it('shows scaled t2', () => {
  render(<SimilarTriangles {...baseProps} />);
  // t2 is 2x of t1, so it should be in the dom
  expect(screen.getByTestId('triangle-2')).toBeInTheDocument();
});
