import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'similarTriangles' }>, 'kind'>;

function ptsToStr(pts: [number, number][]): string {
  return pts.map(([x, y]) => `${x},${y}`).join(' ');
}

function dist(a: [number, number], b: [number, number]): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

function centroid(pts: [number, number][]): [number, number] {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return [cx, cy];
}

export function SimilarTriangles({ ratio, t1 }: Props) {
  // Build t2: scale t1 by ratio, place it offset to the right
  const c1 = centroid(t1);
  // Offset for t2 to avoid overlap
  const offsetX = 160;
  const offsetY = 0;

  const t2: [number, number][] = t1.map(([x, y]) => [
    (x - c1[0]) * ratio + c1[0] + offsetX,
    (y - c1[1]) * ratio + c1[1] + offsetY,
  ]);

  // Side lengths of t1 and t2
  const sides1 = [
    dist(t1[0], t1[1]),
    dist(t1[1], t1[2]),
    dist(t1[2], t1[0]),
  ];
  const sides2 = sides1.map(s => s * ratio);

  return (
    <div className="widget" data-testid="similar-triangles" style={{ padding: 12 }}>
      <svg width={460} height={220} style={{ display: 'block', margin: '0 auto' }}>
        {/* Triangle 1 */}
        <polygon
          data-testid="triangle-1"
          points={ptsToStr(t1)}
          fill="#e3f2fd"
          stroke="#1e88e5"
          strokeWidth={2}
        />
        {t1.map(([x, y], i) => (
          <text key={i} x={x} y={y} dx={x < c1[0] ? -14 : 10} dy={y < c1[1] ? -8 : 14}
            fontSize={12} fill="#1e88e5" fontWeight="bold">
            {String.fromCharCode(65 + i)}
          </text>
        ))}

        {/* Side lengths for t1 */}
        {[0, 1, 2].map(i => {
          const a = t1[i];
          const b = t1[(i + 1) % 3];
          const mx = (a[0] + b[0]) / 2;
          const my = (a[1] + b[1]) / 2;
          return (
            <text key={`sl1-${i}`} x={mx} y={my} textAnchor="middle" fontSize={10} fill="#1565c0">
              {sides1[i].toFixed(1)}
            </text>
          );
        })}

        {/* Triangle 2 */}
        <polygon
          data-testid="triangle-2"
          points={ptsToStr(t2)}
          fill="#e8f5e9"
          stroke="#43a047"
          strokeWidth={2}
        />
        {t2.map(([x, y], i) => {
          const c2 = centroid(t2);
          return (
            <text key={i} x={x} y={y} dx={x < c2[0] ? -14 : 10} dy={y < c2[1] ? -8 : 14}
              fontSize={12} fill="#43a047" fontWeight="bold">
              {String.fromCharCode(65 + i)}'
            </text>
          );
        })}

        {/* Side lengths for t2 */}
        {[0, 1, 2].map(i => {
          const a = t2[i];
          const b = t2[(i + 1) % 3];
          const mx = (a[0] + b[0]) / 2;
          const my = (a[1] + b[1]) / 2;
          return (
            <text key={`sl2-${i}`} x={mx} y={my} textAnchor="middle" fontSize={10} fill="#2e7d32">
              {sides2[i].toFixed(1)}
            </text>
          );
        })}
      </svg>

      <div style={{ textAlign: 'center', marginTop: 8, fontSize: 14 }}>
        相似比 = <strong>{ratio}</strong>：1（△A'B'C' 是 △ABC 的 {ratio} 倍）
      </div>
    </div>
  );
}
