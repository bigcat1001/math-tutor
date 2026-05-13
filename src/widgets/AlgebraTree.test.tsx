import { render, screen, fireEvent } from '@testing-library/react';
import { AlgebraTree } from './AlgebraTree';

describe('AlgebraTree', () => {
  const baseProps = {
    expression: '3a + 5',
    vars: [{ name: 'a', value: 2, min: 0, max: 10 }],
    steps: [
      { highlight: 'a', result: '3 × 2 + 5', note: '把 a 换成 2' },
      { highlight: '×', result: '6 + 5', note: '先算乘法' },
      { highlight: '+', result: '11', note: '再算加法' },
    ],
  };

  it('renders expression', () => {
    render(<AlgebraTree {...baseProps} />);
    expect(screen.getByTestId('expression')).toHaveTextContent('3a + 5');
  });

  it('shows all steps when expanded', () => {
    render(<AlgebraTree {...baseProps} />);
    fireEvent.click(screen.getByText('▶ 一步步算'));
    expect(screen.getByTestId('step-0')).toHaveTextContent('3 × 2 + 5');
    expect(screen.getByTestId('step-2')).toHaveTextContent('11');
  });

  it('updates variable value via slider', () => {
    render(<AlgebraTree {...baseProps} />);
    const slider = screen.getByLabelText('a 的值');
    fireEvent.change(slider, { target: { value: '5' } });
    expect(screen.getByTestId('var-a-value')).toHaveTextContent('5');
  });
});
