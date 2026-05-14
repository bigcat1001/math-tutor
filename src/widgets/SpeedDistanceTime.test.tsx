import { render, screen, fireEvent } from '@testing-library/react';
import { SpeedDistanceTime } from './SpeedDistanceTime';

it('renders speed distance time widget', () => {
  render(
    <SpeedDistanceTime initialSpeed={10} initialTime={5} mode="computeDistance" />
  );
  expect(screen.getByTestId('speed-distance-time')).toBeInTheDocument();
});

it('shows computed distance when mode is computeDistance', () => {
  render(
    <SpeedDistanceTime initialSpeed={10} initialTime={5} mode="computeDistance" />
  );
  expect(screen.getByTestId('result-distance')).toHaveTextContent('50');
});

it('displays correct formula label for each mode', () => {
  const { rerender } = render(
    <SpeedDistanceTime initialSpeed={10} initialTime={5} mode="computeSpeed" />
  );
  expect(screen.getByTestId('formula-display')).toHaveTextContent('v = s ÷ t');

  rerender(<SpeedDistanceTime initialSpeed={10} initialTime={5} mode="computeTime" />);
  expect(screen.getByTestId('formula-display')).toHaveTextContent('t = s ÷ v');
});

it('updates result when slider changes', () => {
  render(
    <SpeedDistanceTime initialSpeed={10} initialTime={5} mode="computeDistance" />
  );
  const speedSlider = screen.getByTestId('slider-speed');
  fireEvent.change(speedSlider, { target: { value: '20' } });
  expect(screen.getByTestId('result-distance')).toHaveTextContent('100');
});
