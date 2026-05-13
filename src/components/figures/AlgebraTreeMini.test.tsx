import { render, screen } from '@testing-library/react';
import { AlgebraTreeMini } from './AlgebraTreeMini';

describe('AlgebraTreeMini', () => {
  it('renders expression and result', () => {
    render(<AlgebraTreeMini expression="3a + 5" varName="a" varValue={2} result="11" />);
    expect(screen.getByText(/3a \+ 5/)).toBeInTheDocument();
    expect(screen.getByTestId('result')).toHaveTextContent('11');
  });
});
