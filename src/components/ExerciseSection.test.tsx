import { render, screen } from '@testing-library/react';
import { ExerciseSection } from './ExerciseSection';
import type { Exercise } from '../lib/types';

const exercises: Exercise[] = [
  { id: 'b1', level: 'base', kind: 'truefalse', stem: '基础题一', answer: true, explain: '.' },
  { id: 'b2', level: 'base', kind: 'truefalse', stem: '基础题二', answer: true, explain: '.' },
  { id: 'p1', level: 'plus', kind: 'truefalse', stem: '提高题一', answer: true, explain: '.' },
];

test('分成"基础"和"提高"两组', () => {
  render(<ExerciseSection conceptId="c" exercises={exercises} />);
  expect(screen.getByRole('heading', { name: '基础题' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /提高题/ })).toBeInTheDocument();
  expect(screen.getByText('基础题一')).toBeInTheDocument();
  expect(screen.getByText('提高题一')).toBeInTheDocument();
});

test('显示做对题数（初始 0 / 3）', () => {
  render(<ExerciseSection conceptId="c" exercises={exercises} />);
  expect(screen.getByText(/0\s*\/\s*3/)).toBeInTheDocument();
});
