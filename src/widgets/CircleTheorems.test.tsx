import { render, screen, fireEvent } from '@testing-library/react';

import { CircleTheorems } from './CircleTheorems';

it('renders circle', () => {
  render(<CircleTheorems centerAngle={60} />);
  expect(screen.getByTestId('circle-theorems')).toBeInTheDocument();
});

it('shows center angle and inscribed angle', () => {
  render(<CircleTheorems centerAngle={60} />);
  expect(screen.getByTestId('center-angle')).toHaveTextContent('60');
  expect(screen.getByTestId('inscribed-angle')).toHaveTextContent('30');
});

it('updates angle via slider', () => {
  render(<CircleTheorems centerAngle={60} />);
  fireEvent.change(screen.getByLabelText('圆心角'), { target: { value: '120' } });
  expect(screen.getByTestId('inscribed-angle')).toHaveTextContent('60');
});
