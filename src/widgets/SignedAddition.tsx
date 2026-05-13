import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'signedAddition' }>, 'kind'>;

const W = 600;
const H = 160;
const PAD = 32;

const formatNum = (n: number) => n < 0 ? `−${Math.abs(n)}` : String(n);

export const SignedAddition: FC<Props> = ({ min, max, a, b, labelA, labelB }) => {
  const [phase, setPhase] = useState<'init' | 'playing' | 'done'>('init');
  const range = max - min;
  const xOf = (v: number) => PAD + ((v - min) / range) * (W - 2 * PAD);
  const result = a + b;

  return (
    <div data-testid="signed-addition" style={{ width: '100%', maxWidth: W }}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="数轴加减">
        {/* 主轴 */}
        <line x1={PAD} y1={H/2} x2={W-PAD} y2={H/2} stroke="#333" strokeWidth="2" />
        {/* 刻度 */}
        {Array.from({ length: range + 1 }).map((_, i) => {
          const v = min + i;
          return (
            <g key={v}>
              <line x1={xOf(v)} y1={H/2 - 4} x2={xOf(v)} y2={H/2 + 4} stroke="#666" />
              {v % Math.max(1, Math.ceil(range / 10)) === 0 && (
                <text x={xOf(v)} y={H/2 + 20} textAnchor="middle" fontSize="11" fill="#666">
                  {formatNum(v)}
                </text>
              )}
            </g>
          );
        })}
        {/* 0 标记 */}
        <line x1={xOf(0)} y1={H/2 - 12} x2={xOf(0)} y2={H/2 + 12} stroke="#0a8" strokeWidth="2" />
        {/* 小车 */}
        <g
          data-testid="start-marker"
          data-value={a}
          style={{
            transform: `translateX(${phase === 'done' ? xOf(result) - xOf(a) : 0}px)`,
            transition: phase === 'playing' ? 'transform 1s ease-in-out' : 'none',
          }}
        >
          <text x={xOf(a)} y={H/2 - 18} textAnchor="middle" fontSize="22">🚗</text>
        </g>
        {/* 跳的箭头(playing/done 时展示) */}
        {phase !== 'init' && (
          <path
            d={`M ${xOf(a)} ${H/2 - 32} Q ${(xOf(a) + xOf(result))/2} ${H/2 - 60} ${xOf(result)} ${H/2 - 32}`}
            fill="none"
            stroke={b >= 0 ? '#0a8' : '#e55'}
            strokeWidth="2"
            strokeDasharray="4"
          />
        )}
        {labelA && <text x={xOf(a)} y={H/2 + 36} textAnchor="middle" fontSize="12" fill="#0a8">{labelA}</text>}
        {labelB && (
          <text x={(xOf(a) + xOf(result))/2} y={H/2 - 64} textAnchor="middle" fontSize="12" fill={b >= 0 ? '#0a8' : '#e55'}>
            {labelB} ({b >= 0 ? '+' : ''}{formatNum(b)})
          </text>
        )}
      </svg>
      <div style={{ marginTop: 8, display: 'flex', gap: 12, alignItems: 'center' }}>
        <button
          onClick={() => {
            setPhase('playing');
            setTimeout(() => setPhase('done'), 1000);
          }}
          disabled={phase !== 'init'}
        >▶ 看怎么跳</button>
        <button onClick={() => setPhase('init')}>⟲</button>
        {phase === 'done' && (
          <span data-testid="result" style={{ marginLeft: 8, fontWeight: 'bold', color: '#333' }}>
            {formatNum(a)} {b >= 0 ? '+' : '−'} {formatNum(Math.abs(b))} = <span style={{ color: '#0a8' }}>{formatNum(result)}</span>
          </span>
        )}
      </div>
    </div>
  );
};
