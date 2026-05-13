import { render, screen } from '@testing-library/react';
import { ThermometerMini } from './ThermometerMini';

test('渲染 aboveLabel、belowLabel、zeroNote 和 0℃ 文字', () => {
  render(<ThermometerMini
    min={-20} max={40}
    aboveLabel="零上(正数)"
    belowLabel="零下(负数)"
    zeroNote="0℃ — 既不正也不负"
  />);
  expect(screen.getByText(/零上\(正数\)/)).toBeInTheDocument();
  expect(screen.getByText(/零下\(负数\)/)).toBeInTheDocument();
  expect(screen.getByText(/既不正也不负/)).toBeInTheDocument();
  expect(screen.getByText('0℃')).toBeInTheDocument();
});

test('有 data-testid="figure-thermometerMini"', () => {
  render(<ThermometerMini min={-10} max={10} />);
  expect(screen.getByTestId('figure-thermometerMini')).toBeInTheDocument();
});

test('aboveLabel/belowLabel 有默认值', () => {
  render(<ThermometerMini min={-10} max={10} />);
  expect(screen.getByText(/零上.*正数/)).toBeInTheDocument();
  expect(screen.getByText(/零下.*负数/)).toBeInTheDocument();
});
