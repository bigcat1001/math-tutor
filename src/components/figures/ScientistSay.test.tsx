import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ScientistSay } from './ScientistSay';

describe('ScientistSay', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <ScientistSay expression="aha" text="原来如此！" />
    );
    expect(container.querySelector('[data-testid="figure-scientistSay"]')).toBeTruthy();
  });

  it('displays text and correct emoji for each expression', () => {
    const cases: Array<[Parameters<typeof ScientistSay>[0]['expression'], string]> = [
      ['curious', '🤔'],
      ['aha', '💡'],
      ['wow', '😮'],
      ['excited', '😄'],
      ['thinking', '🧐'],
    ];
    for (const [expression, emoji] of cases) {
      const { unmount } = render(
        <ScientistSay expression={expression} text={`测试文字-${expression}`} />
      );
      expect(screen.getByTestId('scientist-emoji').textContent).toBe(emoji);
      expect(screen.getByTestId('scientist-text').textContent).toBe(`测试文字-${expression}`);
      unmount();
    }
  });
});
