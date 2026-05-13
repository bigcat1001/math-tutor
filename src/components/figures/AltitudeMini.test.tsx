import { render, screen } from '@testing-library/react';
import { AltitudeMini } from './AltitudeMini';

test('peak / basin 各自渲染 label 和带符号数值', () => {
  render(<AltitudeMini items={[
    { value: 8848, label: '珠峰',     shape: 'peak'  },
    { value: -155, label: '吐鲁番盆地', shape: 'basin' },
  ]} />);
  expect(screen.getByText('珠峰')).toBeInTheDocument();
  expect(screen.getByText('吐鲁番盆地')).toBeInTheDocument();
  expect(screen.getByText('+8848')).toBeInTheDocument();
  expect(screen.getByText('-155')).toBeInTheDocument();
});

test('海平面 label(自定义或默认)', () => {
  render(<AltitudeMini items={[]} seaLevelLabel="海平面就是 0" />);
  expect(screen.getByText('海平面就是 0')).toBeInTheDocument();
});

test('默认 seaLevelLabel', () => {
  render(<AltitudeMini items={[{ value: 100, label: 'X', shape: 'peak' }]} />);
  expect(screen.getByText(/海平面.*0/)).toBeInTheDocument();
});

test('有 data-testid="figure-altitudeMini"', () => {
  render(<AltitudeMini items={[]} />);
  expect(screen.getByTestId('figure-altitudeMini')).toBeInTheDocument();
});
