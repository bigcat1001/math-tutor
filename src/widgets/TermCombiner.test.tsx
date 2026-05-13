import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TermCombiner } from './TermCombiner';

const tokens = [
  { display: '2a', coef: 2, termKey: 'a', color: '#0a8' },
  { display: '+ 3', coef: 3, termKey: 'const', color: '#888' },
  { display: '+ 5a', coef: 5, termKey: 'a', color: '#0a8' },
  { display: '− 1', coef: -1, termKey: 'const', color: '#888' },
];

describe('TermCombiner', () => {
  it('renders all tokens', () => {
    render(<TermCombiner tokens={tokens} result="7a + 2" />);
    expect(screen.getAllByTestId(/^token-/)).toHaveLength(4);
  });

  it('shows result after combining', async () => {
    render(<TermCombiner tokens={tokens} result="7a + 2" />);
    fireEvent.click(screen.getByText('▶ 合并同类项'));
    await waitFor(() => {
      expect(screen.getByTestId('combined-result')).toHaveTextContent('7a + 2');
    }, { timeout: 2000 });
  });

  it('resets', async () => {
    render(<TermCombiner tokens={tokens} result="7a + 2" />);
    fireEvent.click(screen.getByText('▶ 合并同类项'));
    await waitFor(() => expect(screen.getByTestId('combined-result')).toBeInTheDocument(), { timeout: 2000 });
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.queryByTestId('combined-result')).not.toBeInTheDocument();
  });
});
