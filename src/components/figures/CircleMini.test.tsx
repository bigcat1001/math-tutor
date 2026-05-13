import { render, screen } from '@testing-library/react';
import { CircleMini } from './CircleMini';

describe('CircleMini', () => {
  it('renders basic circle with radius label', () => {
    render(<CircleMini radius={50} />);
    expect(screen.getByTestId('circle-mini')).toBeInTheDocument();
    expect(screen.getByText('r')).toBeInTheDocument();
  });
  it('shows diameter when enabled', () => {
    render(<CircleMini radius={50} showDiameter />);
    expect(screen.getByText(/d/)).toBeInTheDocument();
  });
  it('shows center label', () => {
    render(<CircleMini radius={50} centerLabel="O" />);
    expect(screen.getByText('O')).toBeInTheDocument();
  });
});
