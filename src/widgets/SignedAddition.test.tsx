import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SignedAddition } from './SignedAddition';

describe('SignedAddition', () => {
  it('renders number line with start point at a', () => {
    render(<SignedAddition min={-10} max={10} a={3} b={-5} />);
    expect(screen.getByTestId('signed-addition')).toBeInTheDocument();
    expect(screen.getByTestId('start-marker')).toHaveAttribute('data-value', '3');
  });

  it('shows result after playing', async () => {
    render(<SignedAddition min={-10} max={10} a={3} b={-5} />);
    fireEvent.click(screen.getByText('▶ 看怎么跳'));
    await waitFor(() => {
      expect(screen.getByTestId('result')).toHaveTextContent('−2');
    }, { timeout: 2000 });
  });

  it('resets on ⟲ click', async () => {
    render(<SignedAddition min={-10} max={10} a={3} b={-5} />);
    fireEvent.click(screen.getByText('▶ 看怎么跳'));
    await waitFor(() => expect(screen.getByTestId('result')).toHaveTextContent('−2'), { timeout: 2000 });
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.queryByTestId('result')).not.toBeInTheDocument();
  });
});
