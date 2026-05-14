import { render, screen, fireEvent } from '@testing-library/react';
import { OhmsLaw } from './OhmsLaw';

describe('OhmsLaw', () => {
  it('renders with formula display', () => {
    render(<OhmsLaw initialVoltage={12} initialResistance={4} mode="computeCurrent" />);
    expect(screen.getByTestId('ohms-law')).toBeInTheDocument();
    // Formula header shows V = I × R
    const widget = screen.getByTestId('ohms-law');
    expect(widget.textContent).toContain('V');
    expect(widget.textContent).toContain('I');
    expect(widget.textContent).toContain('R');
  });

  it('computeCurrent mode: changing voltage slider updates formula text', () => {
    render(<OhmsLaw initialVoltage={12} initialResistance={4} mode="computeCurrent" />);
    // Initial: I = 12 / 4 = 3
    expect(screen.getByTestId('formula-text')).toHaveTextContent('3');
    // Change voltage to 8
    const slider = screen.getByLabelText('电压 V');
    fireEvent.change(slider, { target: { value: '8' } });
    // Now I = 8 / 4 = 2
    expect(screen.getByTestId('formula-text')).toHaveTextContent('2');
  });

  it('shows the formula text with = sign', () => {
    render(<OhmsLaw initialVoltage={6} initialResistance={3} mode="computeCurrent" />);
    const formulaEl = screen.getByTestId('formula-text');
    // I = V/R = 6/3 = 2
    expect(formulaEl.textContent).toContain('=');
    expect(formulaEl.textContent).toContain('2');
  });
});
