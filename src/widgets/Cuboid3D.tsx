import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'cuboid3D' }>, 'kind'>;

// Isometric 投影:x-axis = (1, 0),y-axis = (cos30, sin30),z-axis = (-cos30, sin30)
// 简化为 SCALE=22,角度 30°
const S = 22; // 每单位长度的像素

function isoX(x: number, _y: number, z: number): number {
  return x * S - z * S * Math.cos(Math.PI / 6);
}
function isoY(_x: number, y: number, z: number): number {
  return -y * S + z * S * Math.sin(Math.PI / 6);
}

export function Cuboid3D({ length, width, height, unit = 'cm', showUnitCubes = false, showFormula = false }: Props) {
  const [phase, setPhase] = useState<'rest' | 'stacking'>('rest');
  const stacking = phase === 'stacking' || showUnitCubes;

  // 视图框:计算所有顶点并定 viewBox
  const pts = [
    isoX(0, 0, 0), isoY(0, 0, 0),
    isoX(length, 0, 0), isoY(length, 0, 0),
    isoX(length, height, 0), isoY(length, height, 0),
    isoX(0, height, 0), isoY(0, height, 0),
    isoX(0, 0, width), isoY(0, 0, width),
    isoX(length, 0, width), isoY(length, 0, width),
    isoX(length, height, width), isoY(length, height, width),
    isoX(0, height, width), isoY(0, height, width),
  ];
  const xs = pts.filter((_, i) => i % 2 === 0);
  const ys = pts.filter((_, i) => i % 2 === 1);
  const minX = Math.min(...xs) - 20, maxX = Math.max(...xs) + 60;
  const minY = Math.min(...ys) - 20, maxY = Math.max(...ys) + 40;

  function face(coords: [number, number, number][], fill: string, stroke = '#444') {
    const pts = coords.map(([x, y, z]) => `${isoX(x, y, z)},${isoY(x, y, z)}`).join(' ');
    return <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="1.2" />;
  }

  // 单位方块网格(在三个可见面上画细线)
  const gridLines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  if (stacking) {
    // 前面(z=width)的 vertical/horizontal grid lines
    for (let i = 1; i < length; i++) gridLines.push({ x1: isoX(i, 0, width), y1: isoY(i, 0, width), x2: isoX(i, height, width), y2: isoY(i, height, width) });
    for (let j = 1; j < height; j++) gridLines.push({ x1: isoX(0, j, width), y1: isoY(0, j, width), x2: isoX(length, j, width), y2: isoY(length, j, width) });
    // 右面(x=length)
    for (let k = 1; k < width; k++) gridLines.push({ x1: isoX(length, 0, k), y1: isoY(length, 0, k), x2: isoX(length, height, k), y2: isoY(length, height, k) });
    for (let j = 1; j < height; j++) gridLines.push({ x1: isoX(length, j, 0), y1: isoY(length, j, 0), x2: isoX(length, j, width), y2: isoY(length, j, width) });
    // 顶面(y=height)
    for (let i = 1; i < length; i++) gridLines.push({ x1: isoX(i, height, 0), y1: isoY(i, height, 0), x2: isoX(i, height, width), y2: isoY(i, height, width) });
    for (let k = 1; k < width; k++) gridLines.push({ x1: isoX(0, height, k), y1: isoY(0, height, k), x2: isoX(length, height, k), y2: isoY(length, height, k) });
  }

  return (
    <div className="widget cuboid3d" data-testid="cuboid3d" data-phase={phase}>
      <svg viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`} style={{ width: '100%', maxWidth: 360, height: 'auto', display: 'block', margin: '0 auto' }} role="img" aria-label="长方体">
        {/* 三个可见面 — 顶/右/前 */}
        {face([[0, height, 0], [length, height, 0], [length, height, width], [0, height, width]], 'rgba(255, 209, 102, 0.45)')}
        {face([[length, 0, 0], [length, height, 0], [length, height, width], [length, 0, width]], 'rgba(38, 166, 154, 0.45)')}
        {face([[0, 0, width], [length, 0, width], [length, height, width], [0, height, width]], 'rgba(66, 165, 245, 0.45)')}
        {gridLines.map((l, i) => <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="#555" strokeWidth="0.6" strokeDasharray="2,2" style={{ transition: 'opacity 400ms', opacity: stacking ? 1 : 0 }} />)}
        {/* 尺寸标注 */}
        <text x={isoX(length / 2, 0, width) - 4} y={isoY(length / 2, 0, width) + 16} textAnchor="middle" fontSize="11" fill="#444">长 = {length} {unit}</text>
        <text x={isoX(length, 0, width / 2) + 10} y={isoY(length, 0, width / 2) + 12} fontSize="11" fill="#444">宽 = {width} {unit}</text>
        <text x={isoX(0, height / 2, width) - 14} y={isoY(0, height / 2, width)} textAnchor="end" fontSize="11" fill="#444">高 = {height} {unit}</text>
      </svg>
      {showFormula && (
        <p style={{ textAlign: 'center', marginTop: 4, fontWeight: 700, color: 'var(--accent)' }}>
          体积 = 长 × 宽 × 高 = {length} × {width} × {height} = {length * width * height} {unit}³
        </p>
      )}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={() => setPhase('stacking')} disabled={phase === 'stacking'}>▶ 看怎么数方块</button>
        <button onClick={() => setPhase('rest')} disabled={phase === 'rest'}>⟲</button>
      </div>
    </div>
  );
}
