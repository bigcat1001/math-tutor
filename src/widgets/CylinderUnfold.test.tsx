import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CylinderUnfold } from './CylinderUnfold';

describe('CylinderUnfold', () => {
  it('renders initial cylinder', () => {
    render(<CylinderUnfold radius={20} height={50} />);
    expect(screen.getByTestId('cylinder-unfold')).toBeInTheDocument();
  });
  it('shows surface area formula after unfold', async () => {
    render(<CylinderUnfold radius={20} height={50} unit="cm" />);
    fireEvent.click(screen.getByText(/展开/));
    await waitFor(() => expect(screen.getAllByText(/2πr/).length).toBeGreaterThan(0), { timeout: 2000 });
  });
  it('resets', async () => {
    render(<CylinderUnfold radius={20} height={50} />);
    fireEvent.click(screen.getByText(/展开/));
    await waitFor(() => expect(screen.getAllByText(/2πr/).length).toBeGreaterThan(0), { timeout: 2000 });
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.queryAllByText(/2πr/).length).toBe(0);
  });
});
