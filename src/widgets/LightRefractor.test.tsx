import { render, screen, fireEvent } from '@testing-library/react';
import { LightRefractor } from './LightRefractor';

describe('LightRefractor', () => {
  it('renders reflect mode and shows initial angle', () => {
    render(<LightRefractor mode="reflect" initialAngle={30} />);
    expect(screen.getByTestId('light-refractor')).toBeInTheDocument();
    expect(screen.getByTestId('incident-angle-value')).toHaveTextContent('30°');
  });

  it('updates angle when slider changes', () => {
    render(<LightRefractor mode="reflect" initialAngle={30} />);
    fireEvent.change(screen.getByLabelText('入射角'), { target: { value: '60' } });
    expect(screen.getByTestId('incident-angle-value')).toHaveTextContent('60°');
  });

  it('shows correct mode label for reflect vs refract', () => {
    const { rerender } = render(<LightRefractor mode="reflect" initialAngle={30} />);
    expect(screen.getByTestId('mode-label')).toHaveTextContent('反射');

    rerender(<LightRefractor mode="refract" initialAngle={30} mediumLabel="空气 → 水" />);
    expect(screen.getByTestId('mode-label')).toHaveTextContent('折射');
  });
});
