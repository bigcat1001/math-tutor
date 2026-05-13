import { render, screen } from '@testing-library/react';
import { AngleConditionMini } from './AngleConditionMini';

const pairs = [
  { angle1: 60, angle2: 60, label: '对顶角相等' },
  { angle1: 60, angle2: 120, label: '邻补角互补' },
];

describe('AngleConditionMini', () => {
  it('renders the component', () => {
    render(<AngleConditionMini pairs={pairs} />);
    expect(screen.getByTestId('angle-condition-mini')).toBeInTheDocument();
  });
  it('displays labels for each pair', () => {
    render(<AngleConditionMini pairs={pairs} />);
    expect(screen.getByText('对顶角相等')).toBeInTheDocument();
    expect(screen.getByText('邻补角互补')).toBeInTheDocument();
  });
});
