import { render, screen, fireEvent } from '@testing-library/react';
import { SectorViewer } from './SectorViewer';

describe('SectorViewer', () => {
  it('renders sector with start angle', () => {
    render(<SectorViewer radius={80} startAngle={60} />);
    expect(screen.getByTestId('sector-viewer')).toBeInTheDocument();
    expect(screen.getByTestId('angle-value')).toHaveTextContent('60');
  });
  it('updates angle via slider', () => {
    render(<SectorViewer radius={80} startAngle={60} />);
    fireEvent.change(screen.getByLabelText('圆心角'), { target: { value: '180' } });
    expect(screen.getByTestId('angle-value')).toHaveTextContent('180');
  });
  it('shows formula labels', () => {
    render(<SectorViewer radius={80} startAngle={90} showFormula />);
    expect(screen.getByText(/弧长/)).toBeInTheDocument();
    expect(screen.getByText(/扇形面积/)).toBeInTheDocument();
  });
});
