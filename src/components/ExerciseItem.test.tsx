import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExerciseItem } from './ExerciseItem';
import { getConceptProgress } from '../lib/progress';
import type { Exercise } from '../lib/types';

const choiceEx: Exercise = {
  id: 'q1', level: 'base', kind: 'choice',
  stem: '哪个是相反的量？', options: ['长和宽', '收入和支出'], answerIndex: 1,
  explain: '收入和支出正好相反。',
};
const fillEx: Exercise = {
  id: 'q2', level: 'base', kind: 'fill', stem: '取出 45 元记作？', answer: '-45',
  explain: '取出是负方向。',
};
const tfEx: Exercise = {
  id: 'q3', level: 'base', kind: 'truefalse', stem: '上升和下降相反。', answer: true,
  explain: '方向相反。',
};

test('选择题：选对显示"答对了"和解析', async () => {
  render(<ExerciseItem conceptId="c" exercise={choiceEx} />);
  await userEvent.click(screen.getByRole('button', { name: '收入和支出' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(screen.getByText(/答对了/)).toBeInTheDocument();
  expect(screen.getByText('收入和支出正好相反。')).toBeInTheDocument();
});

test('选择题：选错显示"再想想"，可以再做一遍', async () => {
  render(<ExerciseItem conceptId="c" exercise={choiceEx} />);
  await userEvent.click(screen.getByRole('button', { name: '长和宽' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(screen.getByText(/再想想/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /再做一遍/ }));
  expect(screen.getByRole('button', { name: '提交' })).toBeInTheDocument();
});

test('选择题：答对了也能"再做一遍"反复练', async () => {
  render(<ExerciseItem conceptId="c" exercise={choiceEx} />);
  await userEvent.click(screen.getByRole('button', { name: '收入和支出' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(screen.getByText(/答对了/)).toBeInTheDocument();
  // 答对后也应该有"再做一遍"按钮
  const retryBtn = screen.getByRole('button', { name: /再做一遍/ });
  await userEvent.click(retryBtn);
  // 回到答题状态：提交按钮重现、feedback 消失
  expect(screen.getByRole('button', { name: '提交' })).toBeInTheDocument();
  expect(screen.queryByText(/答对了/)).not.toBeInTheDocument();
});

test('填空题：答对了再做一遍会清空输入框', async () => {
  render(<ExerciseItem conceptId="c" exercise={fillEx} />);
  const input = screen.getByRole('textbox') as HTMLInputElement;
  await userEvent.type(input, '-45');
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(screen.getByText(/答对了/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /再做一遍/ }));
  expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('');
});

test('再做一遍不会清掉 progress 里 correct=true 的过关记录', async () => {
  render(<ExerciseItem conceptId="cReset" exercise={choiceEx} />);
  await userEvent.click(screen.getByRole('button', { name: '收入和支出' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(getConceptProgress('cReset').exercises['q1']).toEqual({ attempts: 1, correct: true });
  // 答对后再做一遍，且第二次故意选错
  await userEvent.click(screen.getByRole('button', { name: /再做一遍/ }));
  await userEvent.click(screen.getByRole('button', { name: '长和宽' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  // correct 锁定为 true（已经过关了不会倒退），attempts 累计到 2
  expect(getConceptProgress('cReset').exercises['q1']).toEqual({ attempts: 2, correct: true });
});

test('填空题：等价写法判对（输入 −45 也算对）', async () => {
  render(<ExerciseItem conceptId="c" exercise={fillEx} />);
  await userEvent.type(screen.getByRole('textbox'), '−45');
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(screen.getByText(/答对了/)).toBeInTheDocument();
});

test('判断题：点"对"判对', async () => {
  render(<ExerciseItem conceptId="c" exercise={tfEx} />);
  await userEvent.click(screen.getByRole('button', { name: '对' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(screen.getByText(/答对了/)).toBeInTheDocument();
});

test('提交时写进度（attempts 累加，correct 锁定）', async () => {
  render(<ExerciseItem conceptId="cX" exercise={choiceEx} />);
  await userEvent.click(screen.getByRole('button', { name: '长和宽' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  await userEvent.click(screen.getByRole('button', { name: /再做一遍/ }));
  await userEvent.click(screen.getByRole('button', { name: '收入和支出' }));
  await userEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(getConceptProgress('cX').exercises['q1']).toEqual({ attempts: 2, correct: true });
});
