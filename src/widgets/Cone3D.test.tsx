import { render, screen } from '@testing-library/react';
import { Cone3D } from './Cone3D';

describe('Cone3D', () => {
  it('renders with radius and height', () => {
    render(<Cone3D radius={30} height={60} />);
    expect(screen.getByTestId('cone-3d')).toBeInTheDocument();
  });
  it('shows formula when enabled', () => {
    render(<Cone3D radius={30} height={60} unit="cm" showFormula />);
    expect(screen.getByText(/V/)).toBeInTheDocument();
  });
  it('shows unit labels', () => {
    render(<Cone3D radius={30} height={60} unit="cm" />);
    expect(screen.getAllByText(/cm/).length).toBeGreaterThan(0);
  });
});
