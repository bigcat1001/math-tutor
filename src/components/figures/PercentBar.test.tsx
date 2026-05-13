import { render, screen } from '@testing-library/react';
import { PercentBar } from './PercentBar';

describe('PercentBar', () => {
  const parts = [
    { label: '正确', value: 30, color: '#0a8' },
    { label: '错误', value: 70, color: '#e55' },
  ];
  it('renders all parts', () => {
    render(<PercentBar total={100} parts={parts} />);
    expect(screen.getByText('正确')).toBeInTheDocument();
    expect(screen.getByText('错误')).toBeInTheDocument();
  });
  it('shows percentages', () => {
    render(<PercentBar total={100} parts={parts} />);
    expect(screen.getByText('30%')).toBeInTheDocument();
    expect(screen.getByText('70%')).toBeInTheDocument();
  });
});
