import { render, screen } from '@testing-library/react';
import { ExplainSection } from './ExplainSection';
import type { ExplainBlock } from '../lib/types';

const blocks: ExplainBlock[] = [
  { type: 'p', text: '这是一段普通讲解。' },
  { type: 'callout', text: '这是一个高亮提醒。' },
  { type: 'table', headers: ['名称', '方向'], rows: [['钱', '收入'], ['楼层', '地上']] },
];

test('渲染普通段、高亮框、表格', () => {
  render(<ExplainSection blocks={blocks} />);
  expect(screen.getByText('这是一段普通讲解。')).toBeInTheDocument();
  expect(screen.getByText('这是一个高亮提醒。')).toBeInTheDocument();
  expect(screen.getByRole('table')).toBeInTheDocument();
  expect(screen.getByText('收入')).toBeInTheDocument();
});

test('高亮框带 callout 类', () => {
  render(<ExplainSection blocks={blocks} />);
  expect(screen.getByText('这是一个高亮提醒。').closest('.callout')).not.toBeNull();
});

test('派发 directionPair', () => {
  render(<ExplainSection blocks={[{
    type: 'directionPair', centerLabel: 'C',
    left:  { label: 'L', tone: 'neg' },
    right: { label: 'R', tone: 'pos' },
  }]} />);
  expect(screen.getByTestId('figure-directionPair')).toBeInTheDocument();
});

test('派发 thermometerMini', () => {
  render(<ExplainSection blocks={[{ type: 'thermometerMini', min: -10, max: 10 }]} />);
  expect(screen.getByTestId('figure-thermometerMini')).toBeInTheDocument();
});

test('派发 numberLineMini', () => {
  render(<ExplainSection blocks={[{ type: 'numberLineMini', min: -2, max: 2, marks: [] }]} />);
  expect(screen.getByTestId('figure-numberLineMini')).toBeInTheDocument();
});

test('派发 altitudeMini', () => {
  render(<ExplainSection blocks={[{ type: 'altitudeMini', items: [] }]} />);
  expect(screen.getByTestId('figure-altitudeMini')).toBeInTheDocument();
});

test('派发 decimalAreaMini', () => {
  render(<ExplainSection blocks={[{ type: 'decimalAreaMini', columns: 10, rows: 10, xCount: 4, yCount: 5, xLabel: '0.4', yLabel: '0.5', resultLabel: '0.20' }]} />);
  expect(screen.getByTestId('figure-decimalAreaMini')).toBeInTheDocument();
});

test('派发 equationFlowMini', () => {
  render(<ExplainSection blocks={[{ type: 'equationFlowMini', steps: [{ label: '设', text: 'x' }, { label: '列', text: 'x+5=12' }] }]} />);
  expect(screen.getByTestId('figure-equationFlowMini')).toBeInTheDocument();
});

test('派发 probabilityBagMini', () => {
  render(<ExplainSection blocks={[{ type: 'probabilityBagMini', title: '袋子', targetLabel: '红球', fraction: '2/5', balls: [{ label: '红', color: '#e74c3c', count: 2 }] }]} />);
  expect(screen.getByTestId('figure-probabilityBagMini')).toBeInTheDocument();
});

test('派发 frequencyBarsMini', () => {
  render(<ExplainSection blocks={[{ type: 'frequencyBarsMini', title: '频率', bars: [{ label: '10 次', value: 6, max: 10, color: 'var(--warn)' }] }]} />);
  expect(screen.getByTestId('figure-frequencyBarsMini')).toBeInTheDocument();
});

test('派发 cubeStacking', () => {
  render(<ExplainSection blocks={[{ type: 'cubeStacking', rows: 2, cols: 2, layers: 2, unit: 'cm' }]} />);
  expect(screen.getByTestId('figure-cubeStacking')).toBeInTheDocument();
});

test('派发 unitConversion3D', () => {
  render(<ExplainSection blocks={[{ type: 'unitConversion3D', bigSide: 1, bigUnit: 'm', smallSide: 100, smallUnit: 'cm' }]} />);
  expect(screen.getByTestId('figure-unitConversion3D')).toBeInTheDocument();
});

test('派发 historyComic', () => {
  render(<ExplainSection blocks={[{
    type: 'historyComic',
    title: '古代账房为什么需要负数',
    time: '古代商业账本',
    problem: '账本要分清收入和支出。',
    mathIdea: '正负数表示相反方向。',
    panels: [
      { scene: 'trade', caption: '收入进账。', speech: '记 +50。' },
      { scene: 'trade', caption: '欠款出账。', speech: '记 -80。' },
      { scene: 'trade', caption: '方向清楚。', speech: '看符号。' },
    ],
  }]} />);
  expect(screen.getByTestId('figure-historyComic')).toBeInTheDocument();
  expect(screen.getByText('数学史小漫画')).toBeInTheDocument();
  expect(screen.getByText('古代账房为什么需要负数')).toBeInTheDocument();
});
