import { render, screen } from '@testing-library/react';
import { ProgressBar } from './ProgressBar';

test('显示"概念 N / M"', () => {
  render(<ProgressBar unitTitle="正负数初步" currentIndex={1} total={5} />);
  expect(screen.getByText(/正负数初步/)).toBeInTheDocument();
  expect(screen.getByText(/2\s*\/\s*5/)).toBeInTheDocument();   // currentIndex 从 0 数，显示成第 2 个
});
