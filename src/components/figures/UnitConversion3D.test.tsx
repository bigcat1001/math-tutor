import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UnitConversion3D } from './UnitConversion3D';

test('显示大单位 / 小单位文字', () => {
  render(<UnitConversion3D bigSide={1} bigUnit="m" smallSide={100} smallUnit="cm" />);
  expect(screen.getByText(/1 m³/)).toBeInTheDocument();
});

test('点放大,显示小方块密集网格', async () => {
  render(<UnitConversion3D bigSide={1} bigUnit="m" smallSide={100} smallUnit="cm" />);
  await userEvent.click(screen.getByRole('button', { name: /放大|🔍/ }));
  expect(screen.getByText(/1\s*000\s*000|1000000/)).toBeInTheDocument();
});

test('data-testid="figure-unitConversion3D"', () => {
  render(<UnitConversion3D bigSide={1} bigUnit="m" smallSide={100} smallUnit="cm" />);
  expect(screen.getByTestId('figure-unitConversion3D')).toBeInTheDocument();
});
