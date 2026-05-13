import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ElevatorFloors, floorLabel } from './ElevatorFloors';

test('floorLabel：负=B层，0=大堂，正=N楼', () => {
  expect(floorLabel(-2)).toBe('B2');
  expect(floorLabel(-1)).toBe('B1');
  expect(floorLabel(0)).toBe('大堂');
  expect(floorLabel(3)).toBe('3楼');
});

test('点楼层按钮，电梯停过去并显示说明', async () => {
  render(<ElevatorFloors minFloor={-3} maxFloor={5} start={0} />);
  await userEvent.click(screen.getByRole('button', { name: 'B2' }));
  expect(screen.getByTestId('elevator-readout')).toHaveTextContent('-2');
  expect(screen.getByTestId('elevator-readout')).toHaveTextContent('B2');
});

test('当前楼层按钮带 here 类；地下层按钮带 underground 类', async () => {
  render(<ElevatorFloors minFloor={-3} maxFloor={5} start={0} />);
  await userEvent.click(screen.getByRole('button', { name: 'B1' }));
  expect(screen.getByRole('button', { name: 'B1' })).toHaveClass('here');
  expect(screen.getByRole('button', { name: 'B3' })).toHaveClass('underground');
});
