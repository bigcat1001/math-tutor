import { render, screen, fireEvent } from '@testing-library/react';
import { PowerCalculator } from './PowerCalculator';

describe('PowerCalculator', () => {
  it('renders with initial power calculated', () => {
    render(<PowerCalculator initialVoltage={10} initialCurrent={2} />);
    expect(screen.getByTestId('power-calculator')).toBeInTheDocument();
    // P = 10 × 2 = 20 W
    expect(screen.getByTestId('power-display')).toHaveTextContent('20');
  });

  it('changing voltage slider updates power display', () => {
    render(<PowerCalculator initialVoltage={10} initialCurrent={2} />);
    const slider = screen.getByLabelText('电压 U');
    fireEvent.change(slider, { target: { value: '5' } });
    // P = 5 × 2 = 10 W
    expect(screen.getByTestId('power-display')).toHaveTextContent('10');
  });

  it('power display shows W unit', () => {
    render(<PowerCalculator initialVoltage={220} initialCurrent={1} />);
    const display = screen.getByTestId('power-display');
    // P = 220 × 1 = 220 W
    expect(display.textContent).toContain('220');
    expect(display.textContent).toContain('W');
  });
});
