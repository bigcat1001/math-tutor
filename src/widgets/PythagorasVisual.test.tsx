import { render, screen, fireEvent } from '@testing-library/react';
import { PythagorasVisual } from './PythagorasVisual';

describe('PythagorasVisual', () => {
  const baseProps = { a: 3, b: 4 };

  it('renders 3 squares', () => {
    render(<PythagorasVisual {...baseProps} />);
    expect(screen.getByTestId('pythagoras-visual')).toBeInTheDocument();
    expect(screen.getByTestId('square-a')).toBeInTheDocument();
    expect(screen.getByTestId('square-b')).toBeInTheDocument();
    expect(screen.getByTestId('square-c')).toBeInTheDocument();
  });

  it('shows formula with values after play', () => {
    render(<PythagorasVisual {...baseProps} />);
    fireEvent.click(screen.getByText(/演示/));
    expect(screen.getByText(/9 \+ 16 = 25/)).toBeInTheDocument();
  });

  it('resets', () => {
    render(<PythagorasVisual {...baseProps} />);
    fireEvent.click(screen.getByText(/演示/));
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.queryByText(/9 \+ 16/)).not.toBeInTheDocument();
  });
});
