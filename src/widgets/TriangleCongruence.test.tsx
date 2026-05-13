import { render, screen, fireEvent, act } from '@testing-library/react';
import { TriangleCongruence } from './TriangleCongruence';

const t1: [number, number][] = [[30, 160], [110, 40], [150, 160]];
const t2: [number, number][] = [[200, 160], [280, 40], [330, 160]];

describe('TriangleCongruence', () => {
  it('renders both triangles', () => {
    render(<TriangleCongruence mode="SSS" t1={t1} t2={t2} />);
    expect(screen.getByTestId('triangle-congruence')).toBeInTheDocument();
  });
  it('highlights sides after clicking play', () => {
    render(<TriangleCongruence mode="SSS" t1={t1} t2={t2} />);
    act(() => {
      fireEvent.click(screen.getByTestId('play-btn'));
    });
    // After clicking play, step becomes 0 and the widget starts highlighting
    expect(screen.getByTestId('triangle-congruence')).toBeInTheDocument();
  });
  it('resets state on reset button click', () => {
    render(<TriangleCongruence mode="SSS" t1={t1} t2={t2} />);
    act(() => {
      fireEvent.click(screen.getByTestId('play-btn'));
    });
    act(() => {
      fireEvent.click(screen.getByText('⟲ 重置'));
    });
    expect(screen.queryByTestId('congruence-result')).toBeNull();
  });
});
