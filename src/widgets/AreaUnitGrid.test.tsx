import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AreaUnitGrid } from './AreaUnitGrid';

const props = {
  bigSide: 1, bigUnit: 'm', bigAreaLabel: '1 m² (1m × 1m)',
  smallSide: 100, smallUnit: 'cm', smallAreaLabel: '10 000 cm² (100 × 100 个 1 cm²)',
  gridLinesPerSide: 10,
};

test('初始显示大格面积说明', () => {
  render(<AreaUnitGrid {...props} />);
  expect(screen.getByText(/1 m².*1m × 1m/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /放大|🔍/ })).toBeInTheDocument();
});

test('点"放大看里面"后显示小格面积说明', async () => {
  render(<AreaUnitGrid {...props} />);
  await userEvent.click(screen.getByRole('button', { name: /放大|🔍/ }));
  expect(screen.getByText(/10\s*000 cm²/)).toBeInTheDocument();
});

test('放大后能"缩回去"', async () => {
  render(<AreaUnitGrid {...props} />);
  await userEvent.click(screen.getByRole('button', { name: /放大|🔍/ }));
  await userEvent.click(screen.getByRole('button', { name: /缩回|⟲/ }));
  expect(screen.getByText(/1 m².*1m × 1m/)).toBeInTheDocument();
});

test('有 data-testid="area-unit-grid"', () => {
  render(<AreaUnitGrid {...props} />);
  expect(screen.getByTestId('area-unit-grid')).toBeInTheDocument();
});
