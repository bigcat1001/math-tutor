import { render, screen, fireEvent } from '@testing-library/react';
import { LeverBalance } from './LeverBalance';

const props = {
  pivotPosition: 50,
  initialLeftMass: 100,
  initialLeftArm: 20,
  initialRightMass: 200,
  initialRightArm: 10,
};

it('renders lever balance widget', () => {
  render(<LeverBalance {...props} />);
  expect(screen.getByTestId('lever-balance')).toBeInTheDocument();
});

it('shows balanced status when moments are equal', () => {
  // leftMass=100, leftArm=20 → M=2000; rightMass=200, rightArm=10 → M=2000 → balanced
  render(<LeverBalance {...props} />);
  expect(screen.getByTestId('balance-status')).toHaveTextContent('平衡');
});

it('shows tilt when moments are unequal after slider change', () => {
  render(<LeverBalance {...props} />);
  // Change left arm to 5: leftMoment=500, rightMoment=2000 → right heavier
  fireEvent.change(screen.getByTestId('slider-left-arm'), { target: { value: '5' } });
  expect(screen.getByTestId('balance-status')).toHaveTextContent('沉');
});
