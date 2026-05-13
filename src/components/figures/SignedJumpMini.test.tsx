import { render, screen } from '@testing-library/react';
import { SignedJumpMini } from './SignedJumpMini';

describe('SignedJumpMini', () => {
  it('renders with start and delta', () => {
    render(<SignedJumpMini min={-5} max={5} start={2} delta={-4} label="−4" />);
    expect(screen.getByTestId('signed-jump-mini')).toBeInTheDocument();
    expect(screen.getAllByText('−4').length).toBeGreaterThan(0);
  });

  it('shows result label', () => {
    render(<SignedJumpMini min={-5} max={5} start={2} delta={-4} />);
    expect(screen.getByTestId('result')).toHaveTextContent('−2');
  });
});
