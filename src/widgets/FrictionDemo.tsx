import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'frictionDemo' }>, 'kind'>;

export function FrictionDemo({ surfaceTypes, pushForce }: Props) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const surface = surfaceTypes[selectedIdx]!;
  const frictionForce = parseFloat((pushForce * surface.friction).toFixed(2));
  const netForce = parseFloat((pushForce - frictionForce).toFixed(2));
  const isMoving = netForce > 0.001;

  const ARROW_SCALE = 1.8;

  return (
    <div data-testid="friction-demo" className="widget" style={{ padding: '14px 12px', maxWidth: 420 }}>
      {/* Surface selection buttons */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {surfaceTypes.map((s, i) => (
          <button
            key={i}
            data-testid={`surface-btn-${i}`}
            onClick={() => setSelectedIdx(i)}
            style={{
              padding: '5px 14px',
              borderRadius: 20,
              border: `2px solid ${s.color}`,
              background: selectedIdx === i ? s.color : 'white',
              color: selectedIdx === i ? 'white' : s.color,
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: 13,
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* SVG diagram */}
      <svg
        viewBox="0 0 360 140"
        style={{ width: '100%', maxWidth: 360, display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="摩擦力演示"
      >
        {/* Surface */}
        <rect x="20" y="100" width="320" height="30" rx="4" fill={surface.color} opacity="0.35" />
        <rect x="20" y="98" width="320" height="4" rx="2" fill={surface.color} opacity="0.7" />
        <text x="180" y="122" fontSize="11" textAnchor="middle" fill="#666">{surface.label}</text>

        {/* Object */}
        <rect x="140" y="64" width="80" height="36" rx="8" fill="#fff9c4" stroke="#f9a825" strokeWidth="2" />
        <text x="180" y="84" fontSize="13" textAnchor="middle" dominantBaseline="middle"
          fill="#555" fontWeight="600">物体</text>

        {/* Push force arrow (→ right) */}
        <defs>
          <marker id="arrow-push" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#1e88e5" />
          </marker>
          <marker id="arrow-friction" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#e53935" />
          </marker>
        </defs>
        {/* Push arrow */}
        <line x1="40" y1="82" x2={40 + pushForce * ARROW_SCALE} y2="82"
          stroke="#1e88e5" strokeWidth="3" markerEnd="url(#arrow-push)" />
        <text x={40 + pushForce * ARROW_SCALE / 2} y="72" fontSize="11"
          textAnchor="middle" fill="#1e88e5">推力 {pushForce}N</text>

        {/* Friction arrow (← left, opposite direction) */}
        <line x1="320" y1="82" x2={320 - frictionForce * ARROW_SCALE} y2="82"
          stroke="#e53935" strokeWidth="3" markerEnd="url(#arrow-friction)"
          transform="scale(-1,1) translate(-640, 0)" />
        <text x={320 - frictionForce * ARROW_SCALE / 2} y="100" fontSize="11"
          textAnchor="middle" fill="#e53935">摩擦力 {frictionForce}N</text>
      </svg>

      {/* Info panel */}
      <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        <InfoBox label="推力" value={`${pushForce} N`} color="#1e88e5" testId="push-force-display" />
        <InfoBox label="摩擦力" value={`${frictionForce} N`} color="#e53935" testId="friction-force-display" />
        <InfoBox label="净力" value={`${netForce} N`} color={isMoving ? '#43a047' : '#888'} testId="net-force-display" />
      </div>

      <div
        data-testid="motion-status"
        style={{
          textAlign: 'center',
          marginTop: 10,
          fontSize: 16,
          fontWeight: 700,
          color: isMoving ? '#43a047' : '#e53935',
          background: isMoving ? '#e8f5e9' : '#ffebee',
          borderRadius: 8,
          padding: '8px 12px',
        }}
      >
        {isMoving ? '🏃 物体在运动！' : '🛑 物体不动'}
      </div>
    </div>
  );
}

function InfoBox({ label, value, color, testId }: { label: string; value: string; color: string; testId: string }) {
  return (
    <div style={{
      textAlign: 'center',
      background: '#fafafa',
      border: `1.5px solid ${color}`,
      borderRadius: 8,
      padding: '6px 4px',
    }}>
      <div style={{ fontSize: 11, color: '#888' }}>{label}</div>
      <strong data-testid={testId} style={{ color, fontSize: 14 }}>{value}</strong>
    </div>
  );
}
