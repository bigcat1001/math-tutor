import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MagneticLineMini } from './MagneticLineMini';

describe('MagneticLineMini', () => {
  it('renders without crashing', () => {
    const { container } = render(<MagneticLineMini magnetType="bar" />);
    expect(container.querySelector('[data-testid="figure-magneticLineMini"]')).toBeTruthy();
  });

  it('shows bar magnet elements for bar type and current-wire elements for currentWire type', () => {
    const { rerender, container } = render(<MagneticLineMini magnetType="bar" />);
    expect(container.querySelector('[data-testid="mag-bar"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="mag-current-wire"]')).toBeNull();

    rerender(<MagneticLineMini magnetType="currentWire" />);
    expect(container.querySelector('[data-testid="mag-current-wire"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="mag-bar"]')).toBeNull();
  });
});
