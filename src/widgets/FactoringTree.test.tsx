import { render, screen, fireEvent } from '@testing-library/react';
import { FactoringTree } from './FactoringTree';

describe('FactoringTree', () => {
  const baseProps = {
    original: 'x² + 8x + 15',
    steps: [
      { expression: 'x² + 8x + 15', note: '寻找两个数:相加=8,相乘=15' },
      { expression: '= (x + 3)(x + 5)', note: '3+5=8, 3×5=15' },
    ],
    result: '(x + 3)(x + 5)',
  };

  it('renders original expression', () => {
    render(<FactoringTree {...baseProps} />);
    expect(screen.getByTestId('factoring-tree')).toBeInTheDocument();
    expect(screen.getByText('x² + 8x + 15')).toBeInTheDocument();
  });

  it('shows result after all steps', () => {
    render(<FactoringTree {...baseProps} />);
    fireEvent.click(screen.getByText(/下一步/));
    fireEvent.click(screen.getByText(/下一步/));
    expect(screen.getByTestId('factoring-result')).toBeInTheDocument();
    expect(screen.getByTestId('factoring-result')).toHaveTextContent('(x + 3)(x + 5)');
  });

  it('resets', () => {
    render(<FactoringTree {...baseProps} />);
    fireEvent.click(screen.getByText(/下一步/));
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.queryByTestId('step-0')).not.toBeInTheDocument();
    expect(screen.queryByTestId('factoring-result')).not.toBeInTheDocument();
  });
});
