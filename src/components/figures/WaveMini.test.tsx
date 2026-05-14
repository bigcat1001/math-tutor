import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { WaveMini } from './WaveMini';

describe('WaveMini', () => {
  it('renders without crashing', () => {
    const { container } = render(<WaveMini frequency={2} amplitude={20} />);
    expect(container.querySelector('[data-testid="figure-waveMini"]')).toBeTruthy();
  });

  it('displays label when provided', () => {
    render(<WaveMini frequency={1} amplitude={15} label="高音" color="#e53935" />);
    const labelEl = screen.getByTestId('wave-label');
    expect(labelEl.textContent).toBe('高音');
  });
});
