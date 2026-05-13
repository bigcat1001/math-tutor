import { render, screen } from '@testing-library/react';
import { Widget } from './Widget';
import type { WidgetSpec } from '../lib/types';

test('渲染 moneyLedger', () => {
  const spec: WidgetSpec = { kind: 'moneyLedger', start: 5, actions: [{ label: '＋10 红包', delta: 10 }] };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('balance')).toHaveTextContent('5');
});

test('未知 kind 显示兜底文案不崩溃', () => {
  // @ts-expect-error 故意传一个还没实现的 kind
  render(<Widget spec={{ kind: 'notYet' }} />);
  expect(screen.getByText('（这个互动暂时还没做好）')).toBeInTheDocument();
});

test('渲染 shapeMorph', () => {
  const spec: WidgetSpec = { kind: 'shapeMorph', mode: 'parallelogramToRect', base: 100, height: 60 };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('shape-morph')).toBeInTheDocument();
});

test('渲染 areaUnitGrid', () => {
  const spec: WidgetSpec = { kind: 'areaUnitGrid', bigSide: 1, bigUnit: 'm', bigAreaLabel: '1 m²', smallSide: 100, smallUnit: 'cm', smallAreaLabel: '10000 cm²', gridLinesPerSide: 10 };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('area-unit-grid')).toBeInTheDocument();
});

test('渲染 balanceScale', () => {
  const spec: WidgetSpec = { kind: 'balanceScale', initialLeftXs: 1, initialLeftNum: 5, initialRightXs: 0, initialRightNum: 12, ops: [{ label: '同减 5', type: 'subtract', value: 5 }] };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('balance-scale')).toBeInTheDocument();
});

test('渲染 equationSteps', () => {
  const spec: WidgetSpec = { kind: 'equationSteps', steps: [{ equation: 'x=5' }] };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('equation-steps')).toBeInTheDocument();
});

test('渲染 decimalPointShifter', () => {
  const spec: WidgetSpec = { kind: 'decimalPointShifter', initial: '0.5', ops: [{ label: '×10', type: 'mult10' }] };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('decimal-shifter')).toBeInTheDocument();
});

test('渲染 longDivision', () => {
  const spec: WidgetSpec = { kind: 'longDivision', dividend: 1, divisor: 3, maxDigits: 4 };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('long-division')).toBeInTheDocument();
});

test('渲染 spinner', () => {
  const spec: WidgetSpec = { kind: 'spinner', sectors: [{ label: '红', color: '#e00', weight: 1 }, { label: '蓝', color: '#00e', weight: 1 }] };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('spinner')).toBeInTheDocument();
});

test('渲染 diceRoller', () => {
  const spec: WidgetSpec = { kind: 'diceRoller', faces: 6 };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('dice-roller')).toBeInTheDocument();
});

test('渲染 cuboid3D', () => {
  const spec: WidgetSpec = { kind: 'cuboid3D', length: 4, width: 3, height: 2, unit: 'cm' };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('cuboid3d')).toBeInTheDocument();
});

test('渲染 boxNet', () => {
  const spec: WidgetSpec = { kind: 'boxNet', length: 4, width: 3, height: 2, unit: 'cm' };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('box-net')).toBeInTheDocument();
});

test('渲染 volumeFill', () => {
  const spec: WidgetSpec = { kind: 'volumeFill', container: { length: 4, width: 3, height: 2 }, fillType: 'water', unit: 'cm' };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('volume-fill')).toBeInTheDocument();
});

test('渲染 journeyAnimator', () => {
  const spec: WidgetSpec = {
    kind: 'journeyAnimator',
    mode: 'meeting',
    carA: { name: '小红', startX: 0, speed: 4, direction: 1 },
    carB: { name: '小明', startX: 20, speed: 1, direction: -1 },
    durationSec: 4,
    trackLength: 24,
    unit: '千米',
  };
  render(<Widget spec={spec} />);
  expect(screen.getByTestId('journey-animator')).toBeInTheDocument();
});
