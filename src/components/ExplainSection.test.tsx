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
