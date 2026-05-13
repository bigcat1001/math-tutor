import { render, screen, fireEvent } from '@testing-library/react';
import { ParallelLineAngles } from './ParallelLineAngles';

const baseProps = { angle: 60 };

describe('ParallelLineAngles', () => {
  it('renders 8 angle markers', () => {
    render(<ParallelLineAngles {...baseProps} />);
    expect(screen.getByTestId('parallel-line-angles')).toBeInTheDocument();
    for (let i = 1; i <= 8; i++) {
      expect(screen.getByTestId(`angle-${i}`)).toBeInTheDocument();
    }
  });
  it('highlights corresponding angles on click', () => {
    render(<ParallelLineAngles {...baseProps} />);
    fireEvent.click(screen.getByText(/同位角/));
    expect(screen.getByTestId('angle-1')).toHaveAttribute('data-highlight', 'true');
  });
  it('clears highlights on reset', () => {
    render(<ParallelLineAngles {...baseProps} />);
    fireEvent.click(screen.getByText(/同位角/));
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.getByTestId('angle-1')).toHaveAttribute('data-highlight', 'false');
  });
});
