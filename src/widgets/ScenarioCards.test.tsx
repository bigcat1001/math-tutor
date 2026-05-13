import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScenarioCards } from './ScenarioCards';

const cards = [
  { prompt: '吐鲁番盆地比海平面低 155 米，海拔记作？', sign: '-' as const, value: 155, unit: '米' },
  { prompt: '今天比昨天暖了 3℃，气温变化记作？', sign: '+' as const, value: 3, unit: '℃' },
];

test('显示第一张卡', () => {
  render(<ScenarioCards cards={cards} />);
  expect(screen.getByText(/吐鲁番盆地/)).toBeInTheDocument();
});

test('选对正负号 + 填对数 → 判对，能进下一张', async () => {
  render(<ScenarioCards cards={cards} />);
  await userEvent.click(screen.getByRole('button', { name: /负数/ }));
  await userEvent.type(screen.getByRole('spinbutton'), '155');
  await userEvent.click(screen.getByRole('button', { name: '确认' }));
  expect(screen.getByText(/答对了/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /下一张/ }));
  expect(screen.getByText(/今天比昨天暖/)).toBeInTheDocument();
});

test('选错正负号 → 判错并给出正确答案', async () => {
  render(<ScenarioCards cards={cards} />);
  await userEvent.click(screen.getByRole('button', { name: /正数/ }));
  await userEvent.type(screen.getByRole('spinbutton'), '155');
  await userEvent.click(screen.getByRole('button', { name: '确认' }));
  expect(screen.getByText(/再想想|不对/)).toBeInTheDocument();
  expect(screen.getByText(/-155/)).toBeInTheDocument();
});

test('全部答完显示完成', async () => {
  render(<ScenarioCards cards={[cards[0]]} />);
  await userEvent.click(screen.getByRole('button', { name: /负数/ }));
  await userEvent.type(screen.getByRole('spinbutton'), '155');
  await userEvent.click(screen.getByRole('button', { name: '确认' }));
  await userEvent.click(screen.getByRole('button', { name: /完成|下一张/ }));
  expect(screen.getByText(/全部完成|都做完了/)).toBeInTheDocument();
});
