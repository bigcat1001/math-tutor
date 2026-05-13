import { render, screen } from '@testing-library/react';
import { TermGrid } from './TermGrid';

describe('TermGrid', () => {
  const baseProps = {
    rows: ['x', '3'],
    cols: ['x', '5'],
    cells: [['x²', '5x'], ['3x', '15']],
  };

  it('renders the grid', () => {
    render(<TermGrid {...baseProps} />);
    expect(screen.getByTestId('term-grid')).toBeInTheDocument();
    expect(screen.getAllByText('x').length).toBeGreaterThan(0);
  });

  it('shows correct cell values', () => {
    render(<TermGrid {...baseProps} />);
    expect(screen.getByTestId('tg-cell-0-0')).toHaveTextContent('x²');
    expect(screen.getByTestId('tg-cell-1-1')).toHaveTextContent('15');
  });
});
