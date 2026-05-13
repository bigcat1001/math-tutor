import { useState } from 'react';
import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'unitConversion3D' }>, 'type'>;

const W = 240, H = 200;
const BIG_S = 60;  // big cube side in px (zoomedOut)
const GRID_N = 10; // subdivisions per axis when zoomedIn

// Simple isometric projection: x→right+depth, y→up, z→depth
function isoX(c: number, l: number, S: number): number {
  return c * S + l * S * 0.5;
}
function isoY(r: number, l: number, S: number): number {
  return -r * S - l * S * 0.4;
}

function cubeFaces(c: number, r: number, l: number, S: number, zoomedIn: boolean) {
  const fillFront = zoomedIn ? 'rgba(66,165,245,0.30)' : 'rgba(66,165,245,0.50)';
  const fillRight = zoomedIn ? 'rgba(38,166,154,0.22)' : 'rgba(38,166,154,0.40)';
  const fillTop   = zoomedIn ? 'rgba(255,209,102,0.28)' : 'rgba(255,209,102,0.48)';
  const sw = zoomedIn ? 0.4 : 1.2;

  const p = (col: number, row: number, lay: number) =>
    `${isoX(col, lay, S)},${isoY(row, lay, S)}`;

  const front = `${p(c,r,l)} ${p(c+1,r,l)} ${p(c+1,r+1,l)} ${p(c,r+1,l)}`;
  const right = `${p(c+1,r,l)} ${p(c+1,r,l+1)} ${p(c+1,r+1,l+1)} ${p(c+1,r+1,l)}`;
  const top   = `${p(c,r,l)} ${p(c+1,r,l)} ${p(c+1,r,l+1)} ${p(c,r,l+1)}`;

  return (
    <g key={`${c}-${r}-${l}`}>
      <polygon points={front} fill={fillFront} stroke="#444" strokeWidth={sw} />
      <polygon points={right} fill={fillRight} stroke="#444" strokeWidth={sw} />
      <polygon points={top}   fill={fillTop}   stroke="#444" strokeWidth={sw} />
    </g>
  );
}

export function UnitConversion3D({ bigSide, bigUnit, smallSide, smallUnit, label }: Props) {
  const [zoomedIn, setZoomedIn] = useState(false);
  const totalSmall = Math.pow(smallSide, 3); // e.g. 100³ = 1 000 000

  const cubes: React.JSX.Element[] = [];
  if (!zoomedIn) {
    // Single big cube (1×1×1)
    cubes.push(cubeFaces(0, 0, 0, BIG_S, false));
  } else {
    // GRID_N × GRID_N × GRID_N — only render outer surface layer
    const S = BIG_S / GRID_N;
    for (let l = 0; l < GRID_N; l++) {
      for (let r = 0; r < GRID_N; r++) {
        for (let c = 0; c < GRID_N; c++) {
          const onSurface =
            c === 0 || c === GRID_N - 1 ||
            r === 0 || r === GRID_N - 1 ||
            l === 0 || l === GRID_N - 1;
          if (!onSurface) continue;
          cubes.push(cubeFaces(c, r, l, S, true));
        }
      }
    }
  }

  // compute viewBox origin so cube sits centered
  const vx = -10, vy = -(BIG_S + BIG_S * 0.4 + 20);

  return (
    <div
      className="figure figure-unit-conversion-3d"
      data-testid="figure-unitConversion3D"
      style={{ textAlign: 'center' }}
    >
      {label && <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>{label}</p>}
      <svg
        viewBox={`${vx} ${vy} ${W} ${H}`}
        style={{ width: '100%', maxWidth: W, height: 'auto' }}
        role="img"
        aria-label="3D 单位换算"
      >
        {cubes}
      </svg>
      <p style={{ fontWeight: 700, marginTop: 4 }}>
        {!zoomedIn ? (
          <>1 {bigUnit}³ ({bigSide}{bigUnit} × {bigSide}{bigUnit} × {bigSide}{bigUnit})</>
        ) : (
          <>
            {bigSide} {bigUnit}³ 里有{' '}
            <strong>
              {smallSide} × {smallSide} × {smallSide} ={' '}
              {totalSmall.toLocaleString('zh-CN').replace(/,/g, ' ')} 个 1 {smallUnit}³
            </strong>
          </>
        )}
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 6 }}>
        <button onClick={() => setZoomedIn(true)} disabled={zoomedIn}>🔍 放大看里面</button>
        <button onClick={() => setZoomedIn(false)} disabled={!zoomedIn}>⟲ 缩回去</button>
      </div>
    </div>
  );
}
