import { render, screen, fireEvent } from '@testing-library/react';
import { HeatExchange } from './HeatExchange';

const baseProps = {
  objectA: { name: '热水', mass: 100, tempC: 80, specificHeat: 4200 },
  objectB: { name: '冷水', mass: 100, tempC: 20, specificHeat: 4200 },
};

describe('HeatExchange', () => {
  it('renders', () => {
    render(<HeatExchange {...baseProps} />);
    expect(screen.getByTestId('heat-exchange')).toBeInTheDocument();
  });

  it('shows final equilibrium temp', () => {
    render(<HeatExchange {...baseProps} />);
    // 平衡温度 = (100*4200*80 + 100*4200*20) / (100*4200 + 100*4200) = 50°C
    expect(screen.getByText(/50/)).toBeInTheDocument();
  });

  it('starts and resets', async () => {
    render(<HeatExchange {...baseProps} />);
    fireEvent.click(screen.getByText(/接触|开始/));
    fireEvent.click(screen.getByText('⟲'));
    expect(screen.getByTestId('object-a-temp')).toHaveTextContent('80');
  });
});
