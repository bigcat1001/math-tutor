import { render, screen, fireEvent } from '@testing-library/react';
import { LensRayDiagram } from './LensRayDiagram';

const baseProps = {
  focalLength: 10,
  initialObjectDistance: 20,
};

describe('LensRayDiagram', () => {
  it('renders and shows initial object distance', () => {
    render(<LensRayDiagram {...baseProps} />);
    expect(screen.getByTestId('lens-ray-diagram')).toBeInTheDocument();
    expect(screen.getByTestId('image-dist')).toBeInTheDocument();
  });

  it('updates image distance when object distance slider changes', () => {
    render(<LensRayDiagram {...baseProps} />);
    // u=20, f=10 → 1/v = 1/10 - 1/20 = 1/20, v=20
    expect(screen.getByTestId('image-dist')).toHaveTextContent('20.0');
    fireEvent.change(screen.getByLabelText('物距'), { target: { value: '30' } });
    // u=30, f=10 → 1/v = 1/10 - 1/30 = 2/30, v=15
    expect(screen.getByTestId('image-dist')).toHaveTextContent('15.0');
  });

  it('shows image type description', () => {
    render(<LensRayDiagram {...baseProps} />);
    // u=20 > f=10, real inverted image
    expect(screen.getByTestId('image-type')).toHaveTextContent('实像');
  });
});
