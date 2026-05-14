import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Mode = 'fixed' | 'movable' | 'compound';
type Props = Omit<Extract<WidgetSpec, { kind: 'pulleySystem' }>, 'kind'>;

interface ModeInfo {
  label: string;
  description: string;
  ropeSegments: number;
  pullForce: (mass: number) => number;
}

const MODE_INFO: Record<Mode, ModeInfo> = {
  fixed: {
    label: '定滑轮',
    description: '改变力的方向，不省力',
    ropeSegments: 1,
    pullForce: (m) => m * 10, // F = G
  },
  movable: {
    label: '动滑轮',
    description: '省一半力，多用一倍绳',
    ropeSegments: 2,
    pullForce: (m) => (m * 10) / 2,
  },
  compound: {
    label: '滑轮组',
    description: '多个滑轮组合，更省力',
    ropeSegments: 4,
    pullForce: (m) => (m * 10) / 4,
  },
};

function FixedPulleySVG({ loadMass }: { loadMass: number }) {
  return (
    <g>
      {/* Ceiling anchor */}
      <rect x="160" y="20" width="80" height="10" rx="2" fill="#90a4ae" />
      {/* Pulley wheel */}
      <circle cx="200" cy="50" r="22" fill="#f5f5f5" stroke="#78909c" strokeWidth="3" />
      <circle cx="200" cy="50" r="6" fill="#78909c" />
      {/* Rope: right side goes up, left side holds load */}
      <line x1="200" y1="72" x2="200" y2="160" stroke="#8d6e63" strokeWidth="3" />
      <line x1="178" y1="50" x2="148" y2="50" stroke="#8d6e63" strokeWidth="3" />
      <line x1="148" y1="50" x2="148" y2="160" stroke="#8d6e63" strokeWidth="3" />
      {/* Load */}
      <rect x="108" y="160" width="80" height="44" rx="6" fill="#ffcc80" stroke="#ff8f00" strokeWidth="2" />
      <text x="148" y="182" fontSize="13" textAnchor="middle" dominantBaseline="middle"
        fill="#555" fontWeight="700">{loadMass} kg</text>
      {/* Pull arrow */}
      <polygon points="196,90 204,90 200,72" fill="#1e88e5" />
      <text x="220" y="88" fontSize="11" fill="#1e88e5">拉力↑</text>
    </g>
  );
}

function MovablePulleySVG({ loadMass }: { loadMass: number }) {
  return (
    <g>
      {/* Ceiling */}
      <rect x="100" y="20" width="200" height="10" rx="2" fill="#90a4ae" />
      {/* Fixed rope end on left */}
      <line x1="130" y1="30" x2="130" y2="120" stroke="#8d6e63" strokeWidth="3" />
      {/* Rope going over movable pulley */}
      <line x1="200" y1="120" x2="200" y2="30" stroke="#8d6e63" strokeWidth="3" />
      {/* Movable pulley */}
      <circle cx="165" cy="124" r="24" fill="#f5f5f5" stroke="#78909c" strokeWidth="3" />
      <circle cx="165" cy="124" r="6" fill="#78909c" />
      {/* Load hanging from movable pulley axle */}
      <line x1="165" y1="148" x2="165" y2="170" stroke="#8d6e63" strokeWidth="3" />
      <rect x="120" y="170" width="90" height="44" rx="6" fill="#ffcc80" stroke="#ff8f00" strokeWidth="2" />
      <text x="165" y="192" fontSize="13" textAnchor="middle" dominantBaseline="middle"
        fill="#555" fontWeight="700">{loadMass} kg</text>
      {/* Pull arrow */}
      <polygon points="196,60 204,60 200,42" fill="#1e88e5" />
      <text x="212" y="58" fontSize="11" fill="#1e88e5">拉力↑</text>
    </g>
  );
}

function CompoundPulleySVG({ loadMass }: { loadMass: number }) {
  return (
    <g>
      {/* Ceiling */}
      <rect x="80" y="20" width="240" height="10" rx="2" fill="#90a4ae" />
      {/* Top fixed pulleys */}
      <circle cx="150" cy="55" r="18" fill="#f5f5f5" stroke="#78909c" strokeWidth="2.5" />
      <circle cx="150" cy="55" r="5" fill="#78909c" />
      <circle cx="230" cy="55" r="18" fill="#f5f5f5" stroke="#78909c" strokeWidth="2.5" />
      <circle cx="230" cy="55" r="5" fill="#78909c" />
      {/* Bottom movable pulleys */}
      <circle cx="150" cy="125" r="18" fill="#e3f2fd" stroke="#1e88e5" strokeWidth="2.5" />
      <circle cx="150" cy="125" r="5" fill="#1e88e5" />
      <circle cx="230" cy="125" r="18" fill="#e3f2fd" stroke="#1e88e5" strokeWidth="2.5" />
      <circle cx="230" cy="125" r="5" fill="#1e88e5" />
      {/* Ropes (simplified) */}
      <line x1="100" y1="30" x2="100" y2="140" stroke="#8d6e63" strokeWidth="2" />
      <line x1="150" y1="73" x2="150" y2="107" stroke="#8d6e63" strokeWidth="2" />
      <line x1="230" y1="73" x2="230" y2="107" stroke="#8d6e63" strokeWidth="2" />
      <line x1="190" y1="143" x2="280" y2="143" stroke="#8d6e63" strokeWidth="2" />
      <line x1="280" y1="30" x2="280" y2="143" stroke="#8d6e63" strokeWidth="2" />
      {/* Load bar */}
      <rect x="108" y="143" width="164" height="10" rx="3" fill="#78909c" />
      <line x1="190" y1="153" x2="190" y2="170" stroke="#888" strokeWidth="2" />
      <rect x="140" y="170" width="100" height="42" rx="6" fill="#ffcc80" stroke="#ff8f00" strokeWidth="2" />
      <text x="190" y="191" fontSize="12" textAnchor="middle" dominantBaseline="middle"
        fill="#555" fontWeight="700">{loadMass} kg</text>
      {/* Pull arrow */}
      <polygon points="276,68 284,68 280,50" fill="#1e88e5" />
      <text x="288" y="66" fontSize="10" fill="#1e88e5">拉力↑</text>
    </g>
  );
}

export function PulleySystem({ mode: initialMode, loadMass }: Props) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const info = MODE_INFO[mode];
  const pullForce = info.pullForce(loadMass);
  const weight = loadMass * 10;

  return (
    <div data-testid="pulley-system" className="widget" style={{ padding: '14px 12px', maxWidth: 440 }}>
      {/* Mode buttons */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 10, justifyContent: 'center' }}>
        {(Object.keys(MODE_INFO) as Mode[]).map(m => (
          <button
            key={m}
            data-testid={`mode-btn-${m}`}
            onClick={() => setMode(m)}
            style={{
              padding: '5px 12px',
              borderRadius: 16,
              border: '2px solid #78909c',
              background: mode === m ? '#78909c' : 'white',
              color: mode === m ? 'white' : '#546e7a',
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            {MODE_INFO[m].label}
          </button>
        ))}
      </div>

      {/* Pulley diagram */}
      <svg
        viewBox="0 0 400 230"
        style={{ width: '100%', maxWidth: 400, display: 'block', margin: '0 auto' }}
        role="img"
        aria-label={`${info.label}示意图`}
      >
        {mode === 'fixed' && <FixedPulleySVG loadMass={loadMass} />}
        {mode === 'movable' && <MovablePulleySVG loadMass={loadMass} />}
        {mode === 'compound' && <CompoundPulleySVG loadMass={loadMass} />}
      </svg>

      {/* Info */}
      <div style={{ marginTop: 8, background: '#f5f5f5', borderRadius: 8, padding: '8px 12px' }}>
        <div style={{ fontSize: 13, color: '#666', marginBottom: 4 }}>{info.description}</div>
        <div style={{ display: 'flex', gap: 20, fontSize: 14 }}>
          <span>重力 G = <strong>{weight} N</strong></span>
          <span>拉力 F = <strong data-testid="pull-force-display">{pullForce} N</strong></span>
          <span>绳段数 n = <strong>{info.ropeSegments}</strong></span>
        </div>
      </div>
    </div>
  );
}
