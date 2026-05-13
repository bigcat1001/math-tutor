import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NumberLine, pxToValue } from './NumberLine';

test('pxToValue：把横坐标映射成吸附到刻度的数', () => {
  // 一条从 x=0 到 x=400 的数轴，代表 -10 到 10，step=1
  expect(pxToValue(0, 0, 400, -10, 10, 1)).toBe(-10);
  expect(pxToValue(400, 0, 400, -10, 10, 1)).toBe(10);
  expect(pxToValue(200, 0, 400, -10, 10, 1)).toBe(0);
  expect(pxToValue(210, 0, 400, -10, 10, 1)).toBe(0);   // 还在 0 的吸附范围
  expect(pxToValue(230, 0, 400, -10, 10, 1)).toBe(1);
  expect(pxToValue(-50, 0, 400, -10, 10, 1)).toBe(-10); // 超出左边界 → 夹回
});

test('渲染时显示当前读数', () => {
  render(<NumberLine min={-10} max={10} step={1} />);
  expect(screen.getByTestId('nl-readout')).toBeInTheDocument();
});

test('有 target 时，"跳到目标"按钮能把点放到目标并显示 ✓', async () => {
  render(<NumberLine min={-10} max={10} step={1} target={-4} />);
  await userEvent.click(screen.getByRole('button', { name: /跳到 -4/ }));
  expect(screen.getByTestId('nl-readout')).toHaveTextContent('-4');
  expect(screen.getByText(/到啦/)).toBeInTheDocument();
});
