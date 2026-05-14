import { render, screen, fireEvent } from '@testing-library/react';
import { CircuitBuilder } from './CircuitBuilder';

describe('CircuitBuilder', () => {
  it('renders with default closed state and battery', () => {
    render(<CircuitBuilder mode="series" bulbCount={2} />);
    expect(screen.getByTestId('circuit-builder')).toBeInTheDocument();
    expect(screen.getByTestId('status-text')).toHaveTextContent('开关断开');
    // Battery is present
    expect(screen.getByTestId('battery')).toBeInTheDocument();
  });

  it('clicking switch toggles closed/open and updates bulb state text', () => {
    render(<CircuitBuilder mode="series" bulbCount={2} />);
    const btn = screen.getByTestId('switch-btn');
    expect(screen.getByTestId('status-text')).toHaveTextContent('开关断开');
    fireEvent.click(btn);
    expect(screen.getByTestId('status-text')).toHaveTextContent('开关闭合');
    fireEvent.click(btn);
    expect(screen.getByTestId('status-text')).toHaveTextContent('开关断开');
  });

  it('renders parallel mode with correct label', () => {
    render(<CircuitBuilder mode="parallel" bulbCount={3} />);
    expect(screen.getByTestId('circuit-builder')).toBeInTheDocument();
    expect(screen.getByText(/并联电路/)).toBeInTheDocument();
    expect(screen.getByText(/3 个灯泡/)).toBeInTheDocument();
  });
});
