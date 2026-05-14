import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { CircuitMini } from './CircuitMini';

describe('CircuitMini', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <CircuitMini components={['battery', 'bulb', 'switch']} />
    );
    expect(container.querySelector('[data-testid="figure-circuitMini"]')).toBeTruthy();
  });

  it('bulb shows yellow fill when isClosed=true vs grey when false', () => {
    const { rerender, container } = render(
      <CircuitMini components={['battery', 'bulb', 'switch']} isClosed={false} />
    );
    // when open, bulb circle fill should be #fafafa (not lit)
    const circles = container.querySelectorAll('[data-testid="circuit-bulb"] circle');
    const mainCircle = circles[0] as SVGCircleElement;
    expect(mainCircle.getAttribute('fill')).toBe('#fafafa');

    rerender(<CircuitMini components={['battery', 'bulb', 'switch']} isClosed={true} />);
    const circles2 = container.querySelectorAll('[data-testid="circuit-bulb"] circle');
    const mainCircle2 = circles2[0] as SVGCircleElement;
    expect(mainCircle2.getAttribute('fill')).toBe('#fff176');
  });
});
