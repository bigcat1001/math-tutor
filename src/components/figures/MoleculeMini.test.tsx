import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MoleculeMini } from './MoleculeMini';

describe('MoleculeMini', () => {
  it('renders without crashing', () => {
    const { container } = render(<MoleculeMini state="solid" />);
    expect(container.querySelector('[data-testid="figure-moleculeMini"]')).toBeTruthy();
  });

  it('different states produce different molecule counts', () => {
    const counts: Record<string, number> = {};
    for (const state of ['solid', 'liquid', 'gas'] as const) {
      const { container, unmount } = render(<MoleculeMini state={state} />);
      const group = container.querySelector(`[data-testid="molecules-${state}"]`);
      counts[state] = group ? group.querySelectorAll('circle').length : 0;
      unmount();
    }
    // solid = 24 (4x6), liquid = 24, gas = 12 — solid & gas differ
    expect(counts['solid']).toBeGreaterThan(counts['gas']);
    expect(counts['gas']).toBeLessThan(counts['liquid']);
  });
});
