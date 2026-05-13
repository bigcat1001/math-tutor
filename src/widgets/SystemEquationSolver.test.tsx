import { render, screen, fireEvent } from '@testing-library/react';
import { SystemEquationSolver } from './SystemEquationSolver';

const baseProps = {
  equations: ['x + y = 5', '2x - y = 1'] as [string, string],
  method: 'substitution' as const,
  steps: [
    { equation: 'y = 5 - x', note: '从第一个方程解 y' },
    { equation: '2x - (5 - x) = 1', note: '代入第二个方程' },
    { equation: '3x = 6', note: '化简' },
    { equation: 'x = 2, y = 3', note: '求出 x,代回得 y' },
  ],
};

describe('SystemEquationSolver', () => {
  it('renders equations', () => {
    render(<SystemEquationSolver {...baseProps} />);
    expect(screen.getByText(/x \+ y = 5/)).toBeInTheDocument();
    expect(screen.getByText(/2x - y = 1/)).toBeInTheDocument();
  });
  it('shows all steps after play', () => {
    render(<SystemEquationSolver {...baseProps} />);
    fireEvent.click(screen.getByText(/逐步求解/));
    expect(screen.getByText(/x = 2/)).toBeInTheDocument();
  });
  it('resets', () => {
    render(<SystemEquationSolver {...baseProps} />);
    fireEvent.click(screen.getByText(/逐步求解/));
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.queryByText(/x = 2/)).not.toBeInTheDocument();
  });
});
