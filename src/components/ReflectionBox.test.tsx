import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReflectionBox } from './ReflectionBox';
import { getConceptProgress, saveReflection } from '../lib/progress';

test('显示提示语，初值取自进度', () => {
  saveReflection('c1', '负号代表相反方向');
  render(<ReflectionBox conceptId="c1" prompt="今天最重要的一点？" />);
  expect(screen.getByText('今天最重要的一点？')).toBeInTheDocument();
  expect(screen.getByRole('textbox')).toHaveValue('负号代表相反方向');
});

test('打字时即时存进度', async () => {
  render(<ReflectionBox conceptId="c2" prompt="说说看" />);
  await userEvent.type(screen.getByRole('textbox'), '正数往右，负数往左');
  expect(getConceptProgress('c2').reflection).toBe('正数往右，负数往左');
});
