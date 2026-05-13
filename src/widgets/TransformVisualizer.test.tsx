import { render, screen, fireEvent } from '@testing-library/react';
import { TransformVisualizer } from './TransformVisualizer';

describe('TransformVisualizer', () => {
  const baseProps = {
    mode: 'translation' as const,
    points: [[100, 100], [150, 100], [125, 75]] as [number, number][],
    config: { dx: 60, dy: 0 },
  };

  it('renders original shape', () => {
    render(<TransformVisualizer {...baseProps} />);
    expect(screen.getByTestId('transform-visualizer')).toBeInTheDocument();
    expect(screen.getByTestId('original-shape')).toBeInTheDocument();
  });

  it('shows transformed shape after play', () => {
    render(<TransformVisualizer {...baseProps} />);
    fireEvent.click(screen.getByText(/演示/));
    expect(screen.getByTestId('transformed-shape')).toBeInTheDocument();
  });

  it('resets', () => {
    render(<TransformVisualizer {...baseProps} />);
    fireEvent.click(screen.getByText(/演示/));
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.queryByTestId('transformed-shape')).not.toBeInTheDocument();
  });
});
