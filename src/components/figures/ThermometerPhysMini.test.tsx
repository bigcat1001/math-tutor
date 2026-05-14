import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ThermometerPhysMini } from './ThermometerPhysMini';

describe('ThermometerPhysMini', () => {
  it('renders without crashing', () => {
    const { container } = render(<ThermometerPhysMini tempC={25} />);
    expect(container.querySelector('[data-testid="figure-thermometerPhysMini"]')).toBeTruthy();
  });

  it('displays stateLabel when provided', () => {
    render(<ThermometerPhysMini tempC={100} stateLabel="液态" />);
    const el = screen.getByTestId('thermo-state-label');
    expect(el.textContent).toBe('液态');
  });
});
