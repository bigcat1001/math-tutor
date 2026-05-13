import { render, screen } from '@testing-library/react';
import { DirectionPair } from './DirectionPair';

test('渲染中心 label、左右两端 label、可选的箭头文字', () => {
  render(<DirectionPair
    centerLabel="原来的钱"
    left={{ arrowText: '← 出', label: '取出', tone: 'neg' }}
    right={{ arrowText: '进 →', label: '存入', tone: 'pos' }}
  />);
  expect(screen.getByText('原来的钱')).toBeInTheDocument();
  expect(screen.getByText('取出')).toBeInTheDocument();
  expect(screen.getByText('存入')).toBeInTheDocument();
  expect(screen.getByText('← 出')).toBeInTheDocument();
  expect(screen.getByText('进 →')).toBeInTheDocument();
});

test('有 data-testid="figure-directionPair" 容器', () => {
  render(<DirectionPair centerLabel="0" left={{ label: 'A', tone: 'neg' }} right={{ label: 'B', tone: 'pos' }} />);
  expect(screen.getByTestId('figure-directionPair')).toBeInTheDocument();
});
