import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DecimalPointShifter } from './DecimalPointShifter';

const props = {
  initial: '0.7',
  ops: [
    { label: '×10', type: 'mult10' as const },
    { label: '÷10', type: 'div10' as const },
    { label: '复位', type: 'reset' as const },
  ],
};

test('显示初始值', () => {
  render(<DecimalPointShifter {...props} />);
  expect(screen.getByTestId('decimal-shifter-value')).toHaveTextContent('0.7');
});

test('点 ×10 → 7', async () => {
  render(<DecimalPointShifter {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '×10' }));
  expect(screen.getByTestId('decimal-shifter-value')).toHaveTextContent('7');
});

test('点 ×10 两次 → 70', async () => {
  render(<DecimalPointShifter {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '×10' }));
  await userEvent.click(screen.getByRole('button', { name: '×10' }));
  expect(screen.getByTestId('decimal-shifter-value')).toHaveTextContent('70');
});

test('点 ÷10 → 0.07', async () => {
  render(<DecimalPointShifter {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '÷10' }));
  expect(screen.getByTestId('decimal-shifter-value')).toHaveTextContent('0.07');
});

test('复位回到初始', async () => {
  render(<DecimalPointShifter {...props} />);
  await userEvent.click(screen.getByRole('button', { name: '×10' }));
  await userEvent.click(screen.getByRole('button', { name: '复位' }));
  expect(screen.getByTestId('decimal-shifter-value')).toHaveTextContent('0.7');
});

test('data-testid="decimal-shifter"', () => {
  render(<DecimalPointShifter {...props} />);
  expect(screen.getByTestId('decimal-shifter')).toBeInTheDocument();
});
