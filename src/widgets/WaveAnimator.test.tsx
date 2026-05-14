import { render, screen, fireEvent } from '@testing-library/react';
import { WaveAnimator } from './WaveAnimator';

const baseProps = {
  initialFrequency: 2,
  initialAmplitude: 30,
  waveType: 'sound' as const,
};

describe('WaveAnimator', () => {
  it('renders and shows initial f and A values', () => {
    render(<WaveAnimator {...baseProps} />);
    expect(screen.getByTestId('wave-animator')).toBeInTheDocument();
    expect(screen.getByTestId('freq-value')).toHaveTextContent('2');
    expect(screen.getByTestId('amp-value')).toHaveTextContent('30');
  });

  it('updates frequency display when slider changes', () => {
    render(<WaveAnimator {...baseProps} />);
    fireEvent.change(screen.getByLabelText('频率'), { target: { value: '4' } });
    expect(screen.getByTestId('freq-value')).toHaveTextContent('4');
  });

  it('updates amplitude display when slider changes', () => {
    render(<WaveAnimator {...baseProps} />);
    fireEvent.change(screen.getByLabelText('振幅'), { target: { value: '50' } });
    expect(screen.getByTestId('amp-value')).toHaveTextContent('50');
  });
});
