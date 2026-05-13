import { render, screen, fireEvent } from '@testing-library/react';
import { RadicalSimplifier } from './RadicalSimplifier';

describe('RadicalSimplifier', () => {
  const baseProps = {
    original: '√50',
    steps: [
      { expression: '√50 = √(25 × 2)', note: '50 = 25 × 2（25 是完全平方）' },
      { expression: '= √25 × √2', note: '根号下乘积可分开' },
      { expression: '= 5√2', note: '√25 = 5' },
    ],
    result: '5√2',
  };

  it('renders original', () => {
    render(<RadicalSimplifier {...baseProps} />);
    expect(screen.getByText('√50')).toBeInTheDocument();
  });

  it('shows result after play', () => {
    render(<RadicalSimplifier {...baseProps} />);
    fireEvent.click(screen.getByText(/化简/));
    fireEvent.click(screen.getByText(/化简/));
    fireEvent.click(screen.getByText(/化简/));
    expect(screen.getByTestId('result')).toHaveTextContent('5√2');
  });

  it('resets', () => {
    render(<RadicalSimplifier {...baseProps} />);
    fireEvent.click(screen.getByText(/化简/));
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.queryByTestId('result')).not.toBeInTheDocument();
  });
});
