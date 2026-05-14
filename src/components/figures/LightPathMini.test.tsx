import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { LightPathMini } from './LightPathMini';

describe('LightPathMini', () => {
  it('renders without crashing', () => {
    const { container } = render(<LightPathMini mode="straight" />);
    expect(container.querySelector('[data-testid="figure-lightPathMini"]')).toBeTruthy();
  });

  it('renders different elements for each mode', () => {
    // straight
    const { rerender, container } = render(<LightPathMini mode="straight" />);
    expect(container.querySelector('[data-testid="mode-straight"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="mode-reflect"]')).toBeNull();

    // reflect
    rerender(<LightPathMini mode="reflect" incidentAngle={35} />);
    expect(container.querySelector('[data-testid="mode-reflect"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="mode-straight"]')).toBeNull();

    // refract
    rerender(<LightPathMini mode="refract" incidentAngle={45} />);
    expect(container.querySelector('[data-testid="mode-refract"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="mode-reflect"]')).toBeNull();
  });
});
