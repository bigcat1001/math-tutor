import { render, screen, fireEvent } from '@testing-library/react';
import { MagneticField } from './MagneticField';

describe('MagneticField', () => {
  it('renders bar mode by default with field SVG', () => {
    render(<MagneticField mode="bar" />);
    expect(screen.getByTestId('magnetic-field')).toBeInTheDocument();
    expect(screen.getByTestId('field-svg')).toBeInTheDocument();
    expect(screen.getByTestId('bar-field')).toBeInTheDocument();
  });

  it('clicking mode button switches to currentWire and renders wire field', () => {
    render(<MagneticField mode="bar" />);
    const wireBtn = screen.getByTestId('mode-currentWire');
    fireEvent.click(wireBtn);
    expect(screen.getByTestId('wire-field')).toBeInTheDocument();
    expect(screen.getByTestId('mode-label')).toHaveTextContent('通电直导线');
  });

  it('solenoid mode renders solenoid field paths', () => {
    render(<MagneticField mode="solenoid" />);
    expect(screen.getByTestId('solenoid-field')).toBeInTheDocument();
    // SVG should contain path elements (field lines)
    const svg = screen.getByTestId('field-svg');
    const paths = svg.querySelectorAll('path');
    expect(paths.length).toBeGreaterThan(0);
  });
});
