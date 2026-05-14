import { render, screen, fireEvent } from '@testing-library/react';
import { ScientistCharacter } from './ScientistCharacter';

const baseProps = {
  initialExpression: 'curious' as const,
  sayings: [
    { expression: 'curious' as const, text: '欢迎来到物理世界!' },
    { expression: 'aha' as const, text: '原来是这样!' },
  ],
};

it('renders scientist + first saying', () => {
  render(<ScientistCharacter {...baseProps} />);
  expect(screen.getByTestId('scientist-character')).toBeInTheDocument();
  expect(screen.getByTestId('saying-text')).toHaveTextContent('欢迎来到物理世界');
});

it('switches to next saying', () => {
  render(<ScientistCharacter {...baseProps} />);
  fireEvent.click(screen.getByText('▶'));
  expect(screen.getByTestId('saying-text')).toHaveTextContent('原来是这样');
});

it('handles end of sayings gracefully', () => {
  render(<ScientistCharacter {...baseProps} />);
  fireEvent.click(screen.getByText('▶'));
  fireEvent.click(screen.getByText('▶')); // 最后一句之后再点
  expect(screen.getByTestId('saying-text')).toBeInTheDocument(); // 不崩
});
