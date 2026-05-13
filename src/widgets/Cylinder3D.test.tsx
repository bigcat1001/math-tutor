import { render, screen } from '@testing-library/react';
import { Cylinder3D } from './Cylinder3D';

describe('Cylinder3D', () => {
  it('renders with radius and height', () => {
    render(<Cylinder3D radius={30} height={60} />);
    expect(screen.getByTestId('cylinder-3d')).toBeInTheDocument();
  });
  it('shows formula when enabled', () => {
    render(<Cylinder3D radius={30} height={60} unit="cm" showFormula />);
    expect(screen.getByText(/V/)).toBeInTheDocument();
  });
  it('shows unit labels', () => {
    render(<Cylinder3D radius={30} height={60} unit="cm" />);
    expect(screen.getAllByText(/cm/).length).toBeGreaterThan(0);
  });
});
