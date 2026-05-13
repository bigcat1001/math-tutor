import { render, screen, fireEvent } from '@testing-library/react';
import { PolynomialMultiplier } from './PolynomialMultiplier';

describe('PolynomialMultiplier', () => {
  const baseProps = {
    left: ['x', '+3'],
    right: ['x', '+5'],
    cells: [['x²', '3x'], ['5x', '15']],
  };
  it('renders left and right tokens', () => {
    render(<PolynomialMultiplier {...baseProps} />);
    expect(screen.getByTestId('polynomial-multiplier')).toBeInTheDocument();
  });
  it('shows expanded cells after play', () => {
    render(<PolynomialMultiplier {...baseProps} />);
    fireEvent.click(screen.getByText(/展开/));
    expect(screen.getByTestId('cell-0-0')).toHaveTextContent('x²');
    expect(screen.getByTestId('cell-1-1')).toHaveTextContent('15');
  });
  it('resets', () => {
    render(<PolynomialMultiplier {...baseProps} />);
    fireEvent.click(screen.getByText(/展开/));
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.queryByTestId('cell-0-0')).not.toBeInTheDocument();
  });
});
