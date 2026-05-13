import { render, screen, fireEvent } from '@testing-library/react';
import { AnglePlay } from './AnglePlay';

describe('AnglePlay', () => {
  it('renders with start angle', () => {
    render(<AnglePlay startAngle={45} milestones={[90, 180]} />);
    expect(screen.getByTestId('angle-value')).toHaveTextContent('45');
  });

  it('updates angle via slider', () => {
    render(<AnglePlay startAngle={45} milestones={[90, 180]} />);
    const slider = screen.getByLabelText('角度');
    fireEvent.change(slider, { target: { value: '90' } });
    expect(screen.getByTestId('angle-value')).toHaveTextContent('90');
    expect(screen.getByTestId('milestone-label')).toHaveTextContent('直角');
  });

  it('shows "平角" at 180', () => {
    render(<AnglePlay startAngle={45} milestones={[90, 180]} />);
    fireEvent.change(screen.getByLabelText('角度'), { target: { value: '180' } });
    expect(screen.getByTestId('milestone-label')).toHaveTextContent('平角');
  });
});
