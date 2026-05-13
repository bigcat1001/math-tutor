import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConceptPage } from './ConceptPage';
import { conceptWhyNegatives } from '../data/unit-negatives/concept-1-why-negatives';
import { getConceptProgress } from '../lib/progress';

test('渲染概念标题、目标、五段式的小标题', () => {
  render(<ConceptPage concept={conceptWhyNegatives} hasPrev={false} hasNext={true} onPrev={() => {}} onNext={() => {}} />);
  expect(screen.getByText('为什么要有负数')).toBeInTheDocument();
  expect(screen.getByText('先看个问题')).toBeInTheDocument();
  expect(screen.getByText('我们来弄明白')).toBeInTheDocument();
  expect(screen.getByText('动手玩一玩')).toBeInTheDocument();
  expect(screen.getByText('练一练')).toBeInTheDocument();
  expect(screen.getByText('当回小老师')).toBeInTheDocument();
});

test('挂载时把这个概念标记为已访问', () => {
  render(<ConceptPage concept={conceptWhyNegatives} hasPrev={false} hasNext={true} onPrev={() => {}} onNext={() => {}} />);
  expect(getConceptProgress('why-negatives').visited).toBe(true);
});

test('"下一个"按钮触发 onNext；没有上一个时不显示"上一个"', async () => {
  const onNext = vi.fn();
  render(<ConceptPage concept={conceptWhyNegatives} hasPrev={false} hasNext={true} onPrev={() => {}} onNext={onNext} />);
  expect(screen.queryByRole('button', { name: /上一个/ })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: /下一个/ }));
  expect(onNext).toHaveBeenCalled();
});
