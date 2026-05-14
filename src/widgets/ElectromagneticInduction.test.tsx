import { render, screen, fireEvent } from '@testing-library/react';
import { ElectromagneticInduction } from './ElectromagneticInduction';

describe('ElectromagneticInduction', () => {
  it('renders with idle state showing no current', () => {
    render(<ElectromagneticInduction mode="magnetMoves" />);
    expect(screen.getByTestId('electromagnetic-induction')).toBeInTheDocument();
    expect(screen.getByTestId('status-text')).toHaveTextContent('静止 → 无电流');
    // Coil and magnet should be present
    expect(screen.getByTestId('coil')).toBeInTheDocument();
    expect(screen.getByTestId('magnet')).toBeInTheDocument();
  });

  it('clicking play button shows current text', () => {
    render(<ElectromagneticInduction mode="magnetMoves" />);
    const playBtn = screen.getByTestId('play-btn');
    fireEvent.click(playBtn);
    expect(screen.getByTestId('status-text')).toHaveTextContent('有电流');
  });

  it('clicking reset returns to idle state', async () => {
    render(<ElectromagneticInduction mode="coilMoves" />);
    const playBtn = screen.getByTestId('play-btn');
    const resetBtn = screen.getByTestId('reset-btn');
    fireEvent.click(playBtn);
    expect(screen.getByTestId('status-text')).toHaveTextContent('有电流');
    fireEvent.click(resetBtn);
    expect(screen.getByTestId('status-text')).toHaveTextContent('静止 → 无电流');
  });
});
