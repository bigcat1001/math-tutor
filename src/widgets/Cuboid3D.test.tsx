import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Cuboid3D } from './Cuboid3D';

test('显示尺寸标注', () => {
  render(<Cuboid3D length={4} width={3} height={2} unit="cm" />);
  expect(screen.getByText(/长.*4/)).toBeInTheDocument();
  expect(screen.getByText(/宽.*3/)).toBeInTheDocument();
  expect(screen.getByText(/高.*2/)).toBeInTheDocument();
});

test('showFormula=true 显示 V=l×w×h', () => {
  render(<Cuboid3D length={4} width={3} height={2} unit="cm" showFormula />);
  expect(screen.getByText(/4\s*×\s*3\s*×\s*2.*=.*24/)).toBeInTheDocument();
});

test('点 ▶ "看怎么数",显示单位方块', async () => {
  render(<Cuboid3D length={2} width={2} height={2} unit="cm" />);
  await userEvent.click(screen.getByRole('button', { name: /▶|看怎么数|数方块/ }));
  expect(screen.getByTestId('cuboid3d')).toHaveAttribute('data-phase', 'stacking');
});

test('有 data-testid="cuboid3d"', () => {
  render(<Cuboid3D length={2} width={2} height={2} />);
  expect(screen.getByTestId('cuboid3d')).toBeInTheDocument();
});
