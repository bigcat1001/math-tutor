import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ForceArrowMini } from './ForceArrowMini';

const arrows = [
  { dx: 0, dy: -1, label: '重力', color: '#e53935' },
  { dx: 0, dy: 1, label: '支持力', color: '#1565c0' },
];

describe('ForceArrowMini', () => {
  it('renders without crashing', () => {
    const { container } = render(<ForceArrowMini arrows={arrows} />);
    expect(container.querySelector('[data-testid="figure-forceArrowMini"]')).toBeTruthy();
  });

  it('displays all arrow labels', () => {
    render(<ForceArrowMini arrows={arrows} objectLabel="📦" />);
    expect(screen.getByTestId('force-label-0').textContent).toBe('重力');
    expect(screen.getByTestId('force-label-1').textContent).toBe('支持力');
  });
});
