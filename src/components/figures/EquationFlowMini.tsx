import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'equationFlowMini' }>, 'type'>;

export function EquationFlowMini({ steps }: Props) {
  return (
    <div className="figure figure-equation-flow-mini" data-testid="figure-equationFlowMini">
      <svg viewBox="0 0 520 150" role="img" aria-label="列方程解题流程"
           style={{ width: '100%', maxWidth: 520, height: 'auto', display: 'block', margin: '0 auto' }}>
        <defs>
          <marker id="eq-flow-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="#8a8a8a" />
          </marker>
        </defs>
        {steps.map((step, i) => {
          const x = 16 + i * 126;
          return (
            <g key={step.label}>
              <rect x={x} y="34" width="104" height="78" rx="8" fill="#fff" stroke="var(--line)" />
              <circle cx={x + 18} cy="52" r="12" fill="var(--accent-soft)" stroke="var(--accent)" />
              <text x={x + 18} y="56" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--accent)">{i + 1}</text>
              <text x={x + 34} y="54" fontSize="13" fontWeight="800" fill="#333">{step.label}</text>
              <foreignObject x={x + 12} y="66" width="80" height="40">
                <div style={{ fontSize: 12, lineHeight: 1.25, color: '#555', textAlign: 'center' }}>{step.text}</div>
              </foreignObject>
              {i < steps.length - 1 && <line x1={x + 108} y1="73" x2={x + 122} y2="73" stroke="#8a8a8a" strokeWidth="2" markerEnd="url(#eq-flow-arrow)" />}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
