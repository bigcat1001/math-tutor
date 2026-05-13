import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'cubeStacking' }>, 'type'>;

const S = 16; // px per unit edge

function isoX(c: number, l: number): number {
  return c * S + l * S * Math.cos(Math.PI / 6);
}
function isoY(_c: number, r: number, l: number): number {
  return r * S - l * S * Math.sin(Math.PI / 6);
}

export function CubeStacking({ rows, cols, layers, unit, label }: Props) {
  const total = rows * cols * layers;

  // Compute viewBox bounds
  const xs: number[] = [];
  const ys: number[] = [];
  for (let l = 0; l <= layers; l++)
    for (let r = 0; r <= rows; r++)
      for (let c = 0; c <= cols; c++) {
        xs.push(isoX(c, l));
        ys.push(isoY(c, r, l));
      }
  const minX = Math.min(...xs) - 10;
  const maxX = Math.max(...xs) + 80;
  const minY = Math.min(...ys) - 10;
  const maxY = Math.max(...ys) + 30;

  // Render unit cubes: 3 visible faces per cube (front, right, top)
  const cubes: React.JSX.Element[] = [];
  for (let l = 0; l < layers; l++) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const animDelay = (r * cols * layers + c * layers + l) * 40;

        // Front face: (c,r,l) → (c+1,r,l) → (c+1,r+1,l) → (c,r+1,l)
        const front = [
          `${isoX(c, l)},${isoY(c, r, l)}`,
          `${isoX(c + 1, l)},${isoY(c + 1, r, l)}`,
          `${isoX(c + 1, l)},${isoY(c + 1, r + 1, l)}`,
          `${isoX(c, l)},${isoY(c, r + 1, l)}`,
        ].join(' ');

        // Right face: (c+1,r,l) → (c+1,r,l+1) → (c+1,r+1,l+1) → (c+1,r+1,l)
        const right = [
          `${isoX(c + 1, l)},${isoY(c + 1, r, l)}`,
          `${isoX(c + 1, l + 1)},${isoY(c + 1, r, l + 1)}`,
          `${isoX(c + 1, l + 1)},${isoY(c + 1, r + 1, l + 1)}`,
          `${isoX(c + 1, l)},${isoY(c + 1, r + 1, l)}`,
        ].join(' ');

        // Top face: (c,r,l) → (c+1,r,l) → (c+1,r,l+1) → (c,r,l+1)
        const top = [
          `${isoX(c, l)},${isoY(c, r, l)}`,
          `${isoX(c + 1, l)},${isoY(c + 1, r, l)}`,
          `${isoX(c + 1, l + 1)},${isoY(c + 1, r, l + 1)}`,
          `${isoX(c, l + 1)},${isoY(c, r, l + 1)}`,
        ].join(' ');

        cubes.push(
          <g
            key={`${l}-${r}-${c}`}
            style={{
              animation: 'cube-pop 300ms ease-out both',
              animationDelay: `${animDelay}ms`,
            }}
          >
            <polygon points={front} fill="rgba(66,165,245,0.45)" stroke="#444" strokeWidth="0.6" />
            <polygon points={right} fill="rgba(38,166,154,0.35)" stroke="#444" strokeWidth="0.6" />
            <polygon points={top}   fill="rgba(255,209,102,0.50)" stroke="#444" strokeWidth="0.6" />
          </g>,
        );
      }
    }
  }

  return (
    <div
      className="figure figure-cube-stacking"
      data-testid="figure-cubeStacking"
      style={{ textAlign: 'center' }}
    >
      <svg
        viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`}
        style={{ width: '100%', maxWidth: 320, height: 'auto' }}
        role="img"
        aria-label="单位方块堆叠"
      >
        {cubes}
      </svg>
      <p style={{ fontSize: 13, color: 'var(--ink)', marginTop: 4 }}>
        {label && `${label}: `}
        {`${rows} × ${cols} × ${layers} = ${total}`}{' '}
        <strong>个 1 {unit}³ 的单位方块</strong>
      </p>
    </div>
  );
}
