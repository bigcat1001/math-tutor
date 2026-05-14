import { render, screen, fireEvent } from '@testing-library/react';
import { BuoyancyTank } from './BuoyancyTank';

it('renders buoyancy tank widget', () => {
  render(<BuoyancyTank objectDensity={0.5} liquidDensity={1} />);
  expect(screen.getByTestId('buoyancy-tank')).toBeInTheDocument();
});

it('shows floating when object density < liquid density', () => {
  render(<BuoyancyTank objectDensity={0.5} liquidDensity={1} />);
  expect(screen.getByTestId('buoyancy-status')).toHaveTextContent('漂浮');
});

it('shows sinking when object density > liquid density', () => {
  render(<BuoyancyTank objectDensity={2} liquidDensity={1} />);
  expect(screen.getByTestId('buoyancy-status')).toHaveTextContent('下沉');
});

it('shows neutral when densities are equal', () => {
  render(<BuoyancyTank objectDensity={1} liquidDensity={1} />);
  expect(screen.getByTestId('buoyancy-status')).toHaveTextContent('悬浮');
});

it('updates state when slider changes', () => {
  render(<BuoyancyTank objectDensity={0.5} liquidDensity={1} />);
  // Change obj density to 2 → should sink
  fireEvent.change(screen.getByTestId('slider-obj-density'), { target: { value: '2' } });
  expect(screen.getByTestId('buoyancy-status')).toHaveTextContent('下沉');
});
