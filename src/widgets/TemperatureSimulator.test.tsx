import { render, screen, fireEvent } from '@testing-library/react';
import { TemperatureSimulator } from './TemperatureSimulator';

const baseProps = {
  substanceName: '水',
  meltingPoint: 0,
  boilingPoint: 100,
  initialTemp: 20,
};

describe('TemperatureSimulator', () => {
  it('renders and shows substance name', () => {
    render(<TemperatureSimulator {...baseProps} />);
    expect(screen.getByTestId('temperature-simulator')).toBeInTheDocument();
    expect(screen.getByTestId('state-label')).toHaveTextContent('水');
  });

  it('shows correct state at three temperature ranges', () => {
    render(<TemperatureSimulator {...baseProps} initialTemp={20} />);
    const slider = screen.getByLabelText('温度');

    fireEvent.change(slider, { target: { value: '-10' } });
    expect(screen.getByTestId('state-label')).toHaveTextContent('固态');

    fireEvent.change(slider, { target: { value: '50' } });
    expect(screen.getByTestId('state-label')).toHaveTextContent('液态');

    fireEvent.change(slider, { target: { value: '110' } });
    expect(screen.getByTestId('state-label')).toHaveTextContent('气态');
  });

  it('updates temperature and state when slider changes', () => {
    render(<TemperatureSimulator {...baseProps} initialTemp={20} />);
    fireEvent.change(screen.getByLabelText('温度'), { target: { value: '-5' } });
    expect(screen.getByTestId('temp-value')).toHaveTextContent('-5°C');
    expect(screen.getByTestId('state-label')).toHaveTextContent('固态');
  });
});
