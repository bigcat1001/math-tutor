import type { FC } from 'react';

type Props = {
  expression: string;
  varName: string;
  varValue: number;
  result: string;
};

export const AlgebraTreeMini: FC<Props> = ({ expression, varName, varValue, result }) => (
  <div style={{
    margin: '12px auto',
    padding: 12,
    maxWidth: 360,
    background: '#fafafa',
    border: '1px solid #e0e0e0',
    borderRadius: 6,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
    gap: 8,
    fontFamily: 'serif',
    fontSize: 18,
  }}>
    <span>{expression}</span>
    <span style={{ color: '#aaa' }}>→</span>
    <span style={{ color: '#0a8', animation: 'atm-blink 1.4s ease-in-out infinite' }}>
      {varName} = {varValue}
    </span>
    <span style={{ color: '#aaa' }}>→</span>
    <span data-testid="result" style={{ color: '#333', fontWeight: 'bold' }}>{result}</span>
    <style>{`@keyframes atm-blink { 0%,100% {opacity:1} 50% {opacity:0.5} }`}</style>
  </div>
);
