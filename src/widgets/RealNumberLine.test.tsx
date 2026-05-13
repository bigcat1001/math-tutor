import { render, screen } from '@testing-library/react';
import { RealNumberLine } from './RealNumberLine';

describe('RealNumberLine', () => {
  const baseProps = {
    min: -3, max: 5,
    marks: [
      { value: 0, label: '0' },
      { value: Math.SQRT2, label: '√2', isIrrational: true },
      { value: Math.PI, label: 'π', isIrrational: true },
      { value: 3, label: '3' },
    ],
  };

  it('renders number line', () => {
    render(<RealNumberLine {...baseProps} />);
    expect(screen.getByTestId('real-number-line')).toBeInTheDocument();
  });

  it('marks irrational numbers specially', () => {
    render(<RealNumberLine {...baseProps} />);
    expect(screen.getByText('√2')).toBeInTheDocument();
    expect(screen.getByTestId('mark-√2')).toHaveAttribute('data-irrational', 'true');
  });

  it('marks rationals normally', () => {
    render(<RealNumberLine {...baseProps} />);
    expect(screen.getByTestId('mark-0')).toHaveAttribute('data-irrational', 'false');
  });
});
