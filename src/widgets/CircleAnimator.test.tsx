import { render, screen, fireEvent } from '@testing-library/react';
import { CircleAnimator } from './CircleAnimator';

describe('CircleAnimator', () => {
  it('renders circle', () => {
    render(<CircleAnimator radius={50} />);
    expect(screen.getByTestId('circle-animator')).toBeInTheDocument();
  });
  it('shows formula after rearranging', () => {
    render(<CircleAnimator radius={50} slices={24} />);
    fireEvent.click(screen.getByText(/切开看/));
    expect(screen.getByText(/πr²/)).toBeInTheDocument();
  });
  it('resets on ⟲', () => {
    render(<CircleAnimator radius={50} />);
    fireEvent.click(screen.getByText(/切开看/));
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.queryByText(/πr²/)).not.toBeInTheDocument();
  });
});
