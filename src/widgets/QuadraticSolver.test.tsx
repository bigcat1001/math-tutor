import { render, screen, fireEvent } from '@testing-library/react';
import { QuadraticSolver } from './QuadraticSolver';

describe('QuadraticSolver', () => {
  const baseProps = {
    equation: 'x² - 5x + 6 = 0',
    method: 'factoring' as const,
    steps: [
      { equation: '(x - 2)(x - 3) = 0', note: '因式分解' },
      { equation: 'x - 2 = 0 或 x - 3 = 0', note: '两个括号至少一个为 0' },
    ],
    roots: 'x = 2 或 x = 3',
  };

  it('renders equation and method label', () => {
    render(<QuadraticSolver {...baseProps} />);
    expect(screen.getByText('x² - 5x + 6 = 0')).toBeInTheDocument();
    expect(screen.getByText(/因式分解/)).toBeInTheDocument();
  });

  it('shows roots after play', () => {
    render(<QuadraticSolver {...baseProps} />);
    fireEvent.click(screen.getByText(/求解/));
    fireEvent.click(screen.getByText(/求解/));
    expect(screen.getByTestId('roots')).toHaveTextContent('x = 2 或 x = 3');
  });

  it('resets', () => {
    render(<QuadraticSolver {...baseProps} />);
    fireEvent.click(screen.getByText(/求解/));
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.queryByTestId('roots')).not.toBeInTheDocument();
  });
});
