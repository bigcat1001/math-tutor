import { useState, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'lensRayDiagram' }>, 'kind'>;

const W = 480;
const H = 260;
const CX = W / 2; // lens center x
const CY = H / 2; // optical axis y
// Scale: 1 cm = 6 px
const SCALE = 5;

function getImageInfo(f: number, u: number): { v: number; type: string } {
  if (u === f) return { v: Infinity, type: '像在无穷远' };
  const v = 1 / (1 / f - 1 / u);
  let type = '';
  if (v > 0) {
    // Real image on right side
    const m = Math.abs(v / u);
    type = `实像 · 倒立 · ${m > 1 ? '放大' : m < 1 ? '缩小' : '等大'}`;
  } else {
    // Virtual image on same side as object
    const m = Math.abs(v / u);
    type = `虚像 · 正立 · ${m > 1 ? '放大' : '缩小'}`;
  }
  return { v, type };
}

export const LensRayDiagram: FC<Props> = ({ focalLength, initialObjectDistance }) => {
  const [objDist, setObjDist] = useState(initialObjectDistance);

  const f = focalLength;
  const u = objDist;
  const { v, type } = getImageInfo(f, u);

  // SVG coords: object is to the left of lens center
  const objX = CX - u * SCALE;
  const objH = 40; // object arrow height in px

  // Image position
  const imgX = isFinite(v) ? CX + v * SCALE : null;
  const imgH = isFinite(v) ? (objH * Math.abs(v / u)) : 0;
  const imgSign = v > 0 ? -1 : 1; // real image is inverted (tip points down)

  // Focal points
  const fLeftX = CX - f * SCALE;
  const fRightX = CX + f * SCALE;

  // Clamp for display
  const clamp = (x: number) => Math.max(10, Math.min(W - 10, x));

  // Ray 1: parallel to axis from object tip → passes through right focal point after lens
  // Ray 2: through center (no bend)
  // Ray 3: through left focal point → exits parallel to axis after lens

  const tipX = objX;
  const tipY = CY - objH;

  // Ray 1: horizontal from tip → hits lens at (CX, tipY) → goes to right focal point
  const r1x3 = fRightX;
  const r1y3 = CY;
  // extend ray1 beyond focal point
  const r1slope = (r1y3 - tipY) / (r1x3 - CX);
  const r1EndX = W - 5;
  const r1EndY = tipY + r1slope * (r1EndX - CX);

  // Ray 2: from tip through lens center → straight line
  const r2slope = (CY - tipY) / (CX - tipX);
  const r2EndX = imgX !== null ? clamp(imgX) : W - 5;
  const r2EndY = tipY + r2slope * (r2EndX - tipX);

  // Ray 3: from tip through left focal point → exits horizontal
  const r3LFSlope = fLeftX !== tipX ? (CY - tipY) / (fLeftX - tipX) : 0;
  // hits lens at x=CX
  const r3HitY = tipY + r3LFSlope * (CX - tipX);
  const r3EndX = W - 5;
  const r3EndY = r3HitY; // parallel to axis after lens

  const lensHalfH = 90;

  return (
    <div data-testid="lens-ray-diagram" style={{ width: '100%', maxWidth: W }}>
      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="凸透镜成像"
        style={{ display: 'block' }}
      >
        {/* 主光轴 */}
        <line x1={0} y1={CY} x2={W} y2={CY} stroke="#ccc" strokeWidth="1" />

        {/* 透镜(双凸椭圆外形) */}
        <ellipse cx={CX} cy={CY} rx={8} ry={lensHalfH} fill="none" stroke="#60a5fa" strokeWidth="2" />
        {/* 透镜箭头 */}
        <line x1={CX} y1={CY - lensHalfH} x2={CX} y2={CY + lensHalfH} stroke="#60a5fa" strokeWidth="2" />
        <polygon points={`${CX - 5},${CY - lensHalfH + 10} ${CX + 5},${CY - lensHalfH + 10} ${CX},${CY - lensHalfH}`} fill="#60a5fa" />
        <polygon points={`${CX - 5},${CY + lensHalfH - 10} ${CX + 5},${CY + lensHalfH - 10} ${CX},${CY + lensHalfH}`} fill="#60a5fa" />

        {/* 焦点 F */}
        <circle cx={fLeftX} cy={CY} r={4} fill="#f59e0b" />
        <text x={fLeftX - 6} y={CY + 16} fontSize="11" fill="#f59e0b" textAnchor="middle">F</text>
        <circle cx={fRightX} cy={CY} r={4} fill="#f59e0b" />
        <text x={fRightX + 6} y={CY + 16} fontSize="11" fill="#f59e0b" textAnchor="middle">F</text>

        {/* 物体箭头(向上) */}
        {objX > 10 && objX < CX - 5 && (
          <g>
            <line x1={objX} y1={CY} x2={objX} y2={CY - objH} stroke="#22c55e" strokeWidth="2.5" />
            <polygon
              points={`${objX - 5},${CY - objH + 8} ${objX + 5},${CY - objH + 8} ${objX},${CY - objH}`}
              fill="#22c55e"
            />
            <text x={objX} y={CY + 14} fontSize="11" fill="#22c55e" textAnchor="middle">物</text>
          </g>
        )}

        {/* 三条特征光线 */}
        {/* Ray 1: 平行入射 → 过右焦点 */}
        <line x1={clamp(tipX)} y1={tipY} x2={CX} y2={tipY} stroke="#8b5cf6" strokeWidth="1.5" strokeDasharray="none" />
        <line x1={CX} y1={tipY} x2={clamp(r1EndX)} y2={r1EndY} stroke="#8b5cf6" strokeWidth="1.5" />

        {/* Ray 2: 过光心 */}
        <line x1={clamp(tipX)} y1={tipY} x2={clamp(r2EndX)} y2={r2EndY} stroke="#f97316" strokeWidth="1.5" />

        {/* Ray 3: 过左焦点 → 平行射出 */}
        <line x1={clamp(tipX)} y1={tipY} x2={CX} y2={r3HitY} stroke="#06b6d4" strokeWidth="1.5" />
        <line x1={CX} y1={r3HitY} x2={clamp(r3EndX)} y2={r3EndY} stroke="#06b6d4" strokeWidth="1.5" />

        {/* 像箭头 */}
        {imgX !== null && isFinite(imgX) && imgX > 10 && imgX < W - 10 && (
          <g>
            <line
              x1={imgX} y1={CY}
              x2={imgX} y2={CY + imgSign * imgH}
              stroke="#ef4444" strokeWidth="2.5"
            />
            <polygon
              points={`${imgX - 5},${CY + imgSign * imgH - imgSign * 8} ${imgX + 5},${CY + imgSign * imgH - imgSign * 8} ${imgX},${CY + imgSign * imgH}`}
              fill="#ef4444"
            />
            <text x={imgX} y={CY + 14} fontSize="11" fill="#ef4444" textAnchor="middle">像</text>
          </g>
        )}
      </svg>

      {/* 信息展示 */}
      <div style={{ marginTop: 8, fontSize: 13, textAlign: 'center' }}>
        <span>物距 u = {u} cm　</span>
        <span data-testid="image-dist">
          像距 v = {isFinite(v) ? v.toFixed(1) : '∞'} cm
        </span>
        <span>　焦距 f = {f} cm</span>
      </div>
      <div
        data-testid="image-type"
        style={{ textAlign: 'center', fontWeight: 'bold', color: v > 0 ? '#ef4444' : '#8b5cf6', marginTop: 2, fontSize: 13 }}
      >
        {type}
      </div>

      {/* 物距滑块 */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8 }}>
        <label htmlFor="obj-dist-slider">物距 u</label>
        <input
          id="obj-dist-slider"
          aria-label="物距"
          type="range"
          min={f + 1}
          max={f * 5}
          step={1}
          value={objDist}
          onChange={e => setObjDist(Number(e.target.value))}
          style={{ flex: 1 }}
        />
        <span style={{ minWidth: 50 }}>{objDist} cm</span>
      </div>
    </div>
  );
};
