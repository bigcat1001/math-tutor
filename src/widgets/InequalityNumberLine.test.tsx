import { render, screen } from '@testing-library/react';
import { InequalityNumberLine } from './InequalityNumberLine';

describe('InequalityNumberLine', () => {
  it('renders number line', () => {
    render(<InequalityNumberLine min={-5} max={5} conditions={[{op:'>=', value: 2}]} />);
    expect(screen.getByTestId('inequality-number-line')).toBeInTheDocument();
  });
  it('shows filled circle for >=', () => {
    render(<InequalityNumberLine min={-5} max={5} conditions={[{op:'>=', value: 2}]} />);
    expect(screen.getByTestId('endpoint-0')).toHaveAttribute('data-filled', 'true');
  });
  it('shows open circle for >', () => {
    render(<InequalityNumberLine min={-5} max={5} conditions={[{op:'>', value: 2}]} />);
    expect(screen.getByTestId('endpoint-0')).toHaveAttribute('data-filled', 'false');
  });
});
