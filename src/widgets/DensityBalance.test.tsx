import { render, screen, fireEvent } from '@testing-library/react';
import { DensityBalance } from './DensityBalance';

const objects = [
  { label: '铁', density: 7.8, color: '#6b7280' },
  { label: '铝', density: 2.7, color: '#93c5fd' },
  { label: '木头', density: 0.6, color: '#a16207' },
];

const baseProps = {
  objects,
  volume: 100,
};

describe('DensityBalance', () => {
  it('renders and shows initial masses', () => {
    render(<DensityBalance {...baseProps} />);
    expect(screen.getByTestId('density-balance')).toBeInTheDocument();
    // Default: left=铁(7.8*100=780g), right=铝(2.7*100=270g)
    expect(screen.getByTestId('left-mass')).toHaveTextContent('780.0');
    expect(screen.getByTestId('right-mass')).toHaveTextContent('270.0');
  });

  it('updates right mass when right object is changed', () => {
    render(<DensityBalance {...baseProps} />);
    fireEvent.change(screen.getByLabelText('右盘物体'), { target: { value: '2' } });
    // Wood: 0.6 * 100 = 60g
    expect(screen.getByTestId('right-mass')).toHaveTextContent('60.0');
  });

  it('shows balance result text and correct mass calculation', () => {
    render(<DensityBalance {...baseProps} />);
    // 铁 > 铝, left is heavier
    expect(screen.getByTestId('balance-result')).toHaveTextContent('左盘');
    // Switch to equal objects
    fireEvent.change(screen.getByLabelText('左盘物体'), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText('右盘物体'), { target: { value: '0' } });
    expect(screen.getByTestId('balance-result')).toHaveTextContent('平衡');
  });
});
