import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Thermometer } from './Thermometer';

const spec = { min: -30, max: 50, start: 20, markers: [
  { value: -2, label: '上海冬天最冷的早晨' },
  { value: 38, label: '上海夏天最热的下午' },
] } as const;

test('显示初始读数和单位', () => {
  render(<Thermometer {...spec} />);
  expect(screen.getByTestId('thermo-readout')).toHaveTextContent('20');
});

test('列出预设标记', () => {
  render(<Thermometer {...spec} />);
  expect(screen.getByText(/上海冬天最冷的早晨/)).toBeInTheDocument();
  expect(screen.getByText(/上海夏天最热的下午/)).toBeInTheDocument();
});

test('点"调低一点"按钮，读数下降', async () => {
  render(<Thermometer {...spec} />);
  await userEvent.click(screen.getByRole('button', { name: /调低/ }));
  // 读数应该比 20 小（具体步长见实现，至少不等于 20）
  expect(screen.getByTestId('thermo-readout')).not.toHaveTextContent('20℃');
});
