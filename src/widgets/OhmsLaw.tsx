import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'ohmsLaw' }>, 'kind'>;

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function round2(v: number) {
  return Math.round(v * 100) / 100;
}

const SLIDER_STYLE = (color: string) => ({
  flex: 1,
  accentColor: color,
  cursor: 'pointer',
} as React.CSSProperties);

const LABEL_STYLE = (color: string): React.CSSProperties => ({
  fontWeight: 'bold',
  color,
  minWidth: 80,
  fontSize: 15,
});

const VALUE_BOX_STYLE = (color: string): React.CSSProperties => ({
  background: `${color}22`,
  border: `2px solid ${color}`,
  borderRadius: 6,
  padding: '4px 12px',
  fontWeight: 'bold',
  color,
  fontSize: 18,
  minWidth: 80,
  textAlign: 'center',
});

export const OhmsLaw: FC<Props> = ({ initialVoltage, initialResistance, mode }) => {
  const [voltage, setVoltage] = useState(clamp(initialVoltage, 1, 24));
  const [resistance, setResistance] = useState(clamp(initialResistance, 1, 100));
  const [current, setCurrent] = useState(round2(clamp(initialVoltage, 1, 24) / clamp(initialResistance, 1, 100)));

  // Derived (computed) values
  let computedValue: number;
  let formulaText: string;

  if (mode === 'computeCurrent') {
    computedValue = round2(voltage / resistance);
    formulaText = `I = V ÷ R = ${voltage} ÷ ${resistance} = ${computedValue} A`;
  } else if (mode === 'computeVoltage') {
    computedValue = round2(current * resistance);
    formulaText = `V = I × R = ${current} × ${resistance} = ${computedValue} V`;
  } else {
    // computeResistance
    computedValue = current > 0 ? round2(voltage / current) : 0;
    formulaText = `R = V ÷ I = ${voltage} ÷ ${current} = ${computedValue} Ω`;
  }

  return (
    <div
      data-testid="ohms-law"
      style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, background: '#fafafa' }}
    >
      {/* Formula display */}
      <div
        style={{
          textAlign: 'center',
          fontSize: 26,
          fontFamily: 'serif',
          marginBottom: 16,
          letterSpacing: 2,
        }}
      >
        <span style={{ color: '#c62828' }}>V</span>
        {' = '}
        <span style={{ color: '#1565c0' }}>I</span>
        {' × '}
        <span style={{ color: '#2e7d32' }}>R</span>
      </div>

      {/* Sliders and computed box */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Voltage */}
        {mode !== 'computeVoltage' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={LABEL_STYLE('#c62828')}>电压 V (V)</span>
            <input
              aria-label="电压 V"
              type="range"
              min={1}
              max={24}
              step={1}
              value={voltage}
              onChange={e => setVoltage(Number(e.target.value))}
              style={SLIDER_STYLE('#c62828')}
            />
            <span data-testid="voltage-value" style={VALUE_BOX_STYLE('#c62828')}>{voltage} V</span>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={LABEL_STYLE('#c62828')}>电压 V (V)</span>
            <span style={{ flex: 1 }} />
            <span data-testid="voltage-value" style={{ ...VALUE_BOX_STYLE('#c62828'), opacity: 0.7 }}>{computedValue} V ← 算出</span>
          </div>
        )}

        {/* Current */}
        {mode !== 'computeCurrent' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={LABEL_STYLE('#1565c0')}>电流 I (A)</span>
            <input
              aria-label="电流 I"
              type="range"
              min={0.1}
              max={10}
              step={0.1}
              value={current}
              onChange={e => setCurrent(Number(e.target.value))}
              style={SLIDER_STYLE('#1565c0')}
            />
            <span data-testid="current-value" style={VALUE_BOX_STYLE('#1565c0')}>{current} A</span>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={LABEL_STYLE('#1565c0')}>电流 I (A)</span>
            <span style={{ flex: 1 }} />
            <span data-testid="current-value" style={{ ...VALUE_BOX_STYLE('#1565c0'), opacity: 0.7 }}>{computedValue} A ← 算出</span>
          </div>
        )}

        {/* Resistance */}
        {mode !== 'computeResistance' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={LABEL_STYLE('#2e7d32')}>电阻 R (Ω)</span>
            <input
              aria-label="电阻 R"
              type="range"
              min={1}
              max={100}
              step={1}
              value={resistance}
              onChange={e => setResistance(Number(e.target.value))}
              style={SLIDER_STYLE('#2e7d32')}
            />
            <span data-testid="resistance-value" style={VALUE_BOX_STYLE('#2e7d32')}>{resistance} Ω</span>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={LABEL_STYLE('#2e7d32')}>电阻 R (Ω)</span>
            <span style={{ flex: 1 }} />
            <span data-testid="resistance-value" style={{ ...VALUE_BOX_STYLE('#2e7d32'), opacity: 0.7 }}>{computedValue} Ω ← 算出</span>
          </div>
        )}
      </div>

      {/* Result */}
      <div
        data-testid="formula-text"
        style={{
          marginTop: 16,
          background: '#e8f5e9',
          borderRadius: 8,
          padding: '10px 16px',
          fontFamily: 'serif',
          fontSize: 17,
          textAlign: 'center',
          color: '#1b5e20',
          fontWeight: 'bold',
        }}
      >
        {formulaText}
      </div>
    </div>
  );
};
