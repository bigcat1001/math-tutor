import { render, screen } from '@testing-library/react';
import { NumberLineMini } from './NumberLineMini';

test('画出 ticks(从 min 到 max 每 step 一格)', () => {
  render(<NumberLineMini min={-2} max={2} marks={[]} />);
  // 5 个 tick label: -2 -1 0 1 2
  ['-2', '-1', '0', '1', '2'].forEach((v) => expect(screen.getByText(v)).toBeInTheDocument());
});

test('marks 渲染:label 出现,圆点用对应 tone 颜色(粗略 — 看到 label 即可)', () => {
  render(<NumberLineMini min={-4} max={4} marks={[
    { value: -3, label: '-3 这里', tone: 'neg' },
    { value: 3,  label: '3 这里',  tone: 'pos' },
  ]} />);
  expect(screen.getByText('-3 这里')).toBeInTheDocument();
  expect(screen.getByText('3 这里')).toBeInTheDocument();
});

test('connectors 渲染:label 出现', () => {
  render(<NumberLineMini min={-4} max={4} marks={[]} connectors={[
    { from: 0, to: -3, label: '3 格' },
    { from: 0, to:  3, label: '3 格' },
  ]} />);
  const labels = screen.getAllByText('3 格');
  expect(labels.length).toBe(2);
});

test('directionLabels 渲染', () => {
  render(<NumberLineMini min={-5} max={5} marks={[]} directionLabels={{ left: '← 更小', right: '更大 →' }} />);
  expect(screen.getByText('← 更小')).toBeInTheDocument();
  expect(screen.getByText('更大 →')).toBeInTheDocument();
});

test('有 data-testid="figure-numberLineMini"', () => {
  render(<NumberLineMini min={-1} max={1} marks={[]} />);
  expect(screen.getByTestId('figure-numberLineMini')).toBeInTheDocument();
});
