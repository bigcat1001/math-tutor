# 沪教版五年级下册 全单元实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development.

**Goal:** 在已建成的 5上 React 工具上扩展沪教版 5下 全 6 单元(23 概念),加 4 个新 widget(Cuboid3D / BoxNet / VolumeFill / JourneyAnimator)+ 2 个新动画 figure 类型(cubeStacking / unitConversion3D),并给 5下 概念用上"多动画 per concept"(主 widget + 2-3 个 inline animated figure)。

**Architecture:** 沿用现有 — `WidgetSpec` 扩 4 kind,`ExplainBlock` 扩 2 type,6 个新 unit-* 数据目录,加入 `course.units`。无 App 改动(UnitTabs 已支持多单元)。

**Tech Stack:** 同前。

**仓库根:** `/mnt/sda1/分析数据归档/08_数学课纲/`,master 分支。
**Spec:** `docs/superpowers/specs/2026-05-13-grade5b-full-design.md`。

---

## File Structure

```
src/lib/types.ts                          (改:WidgetSpec +4,ExplainBlock +2)
src/widgets/
  Cuboid3D.tsx + .test                    (新)
  BoxNet.tsx + .test                      (新)
  VolumeFill.tsx + .test                  (新)
  JourneyAnimator.tsx + .test             (新)
  Widget.tsx + .test                      (改:加 4 case)
src/components/figures/
  CubeStacking.tsx + .test                (新)
  UnitConversion3D.tsx + .test            (新)
src/components/ExplainSection.tsx + .test (改:加 2 case)
src/data/unit-g5b-review/                 (新,5下 单元 1)
src/data/unit-g5b-negatives2/             (新,单元 2)
src/data/unit-g5b-equation-apps/          (新,单元 3)
src/data/unit-g5b-volume/                 (新,单元 4 重头)
src/data/unit-g5b-problems/               (新,单元 5)
src/data/unit-g5b-review-final/           (新,单元 6 总复习)
src/data/index.ts                         (改:加 6 unit 到 course)
```

**37 个任务**。

---

## Task 1: 类型扩展 — WidgetSpec +4 + ExplainBlock +2

**Files:** `src/lib/types.ts`

- [ ] **Step 1**: 在 `WidgetSpec` 联合末尾追加:

```ts
  | { kind: 'cuboid3D';
      length: number; width: number; height: number;
      unit?: string;
      showUnitCubes?: boolean;
      showFormula?: boolean;
    }
  | { kind: 'boxNet';
      length: number; width: number; height: number;
      unit?: string;
    }
  | { kind: 'volumeFill';
      container: { length: number; width: number; height: number };
      fillType: 'water' | 'cubes';
      unit?: string;
    }
  | { kind: 'journeyAnimator';
      mode: 'meeting' | 'chasing' | 'oneWay';
      carA: { name: string; startX: number; speed: number; direction: 1 | -1 };
      carB?: { name: string; startX: number; speed: number; direction: 1 | -1 };
      durationSec: number;
      trackLength: number;
      unit?: string;
    };
```

- [ ] **Step 2**: 在 `ExplainBlock` 联合末尾追加:

```ts
  | { type: 'cubeStacking';
      rows: number; cols: number; layers: number;
      unit: string;
      label?: string;
    }
  | { type: 'unitConversion3D';
      bigSide: number; bigUnit: string;
      smallSide: number; smallUnit: string;
      label?: string;
    };
```

- [ ] **Step 3**: `npx tsc -b && npm run test:ci && npm run build` 全过(131/131)。`feat(types): add 4 widget kinds + 2 figure types for grade 5b`。

---

## Task 2: Cuboid3D widget(TDD)

**Files:** `src/widgets/Cuboid3D.tsx` + test

- [ ] **Step 1** 测试 `src/widgets/Cuboid3D.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Cuboid3D } from './Cuboid3D';

test('显示尺寸标注', () => {
  render(<Cuboid3D length={4} width={3} height={2} unit="cm" />);
  expect(screen.getByText(/长.*4/)).toBeInTheDocument();
  expect(screen.getByText(/宽.*3/)).toBeInTheDocument();
  expect(screen.getByText(/高.*2/)).toBeInTheDocument();
});

test('showFormula=true 显示 V=l×w×h', () => {
  render(<Cuboid3D length={4} width={3} height={2} unit="cm" showFormula />);
  expect(screen.getByText(/4\s*×\s*3\s*×\s*2.*=.*24/)).toBeInTheDocument();
});

test('点 ▶ "看怎么数",显示单位方块', async () => {
  render(<Cuboid3D length={2} width={2} height={2} unit="cm" />);
  await userEvent.click(screen.getByRole('button', { name: /▶|看怎么数|数方块/ }));
  expect(screen.getByTestId('cuboid3d')).toHaveAttribute('data-phase', 'stacking');
});

test('有 data-testid="cuboid3d"', () => {
  render(<Cuboid3D length={2} width={2} height={2} />);
  expect(screen.getByTestId('cuboid3d')).toBeInTheDocument();
});
```

- [ ] **Step 2** 跑 → 红。

- [ ] **Step 3** 写 `src/widgets/Cuboid3D.tsx`:

```tsx
import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'cuboid3D' }>, 'kind'>;

// Isometric 投影:x-axis = (1, 0),y-axis = (cos30, sin30),z-axis = (-cos30, sin30)
// 简化为 SCALE=22,角度 30°
const S = 22; // 每单位长度的像素

function isoX(x: number, y: number, z: number): number {
  return x * S - z * S * Math.cos(Math.PI / 6);
}
function isoY(x: number, y: number, z: number): number {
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
```

- [ ] **Step 4**: 跑测试 → 4 pass。tsc + test:ci + build 全过。

- [ ] **Step 5**: Commit `feat(widgets): add Cuboid3D (isometric volume visualization)`。

---

## Task 3: Cuboid3D 接派发器

- [ ] 加 test、import、case 'cuboid3D'。Commit `feat(widgets): wire Cuboid3D`。

---

## Task 4: BoxNet widget(TDD)

**Files:** `src/widgets/BoxNet.tsx` + test

- [ ] **Step 1** 测试:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BoxNet } from './BoxNet';

test('显示 6 个面 + 总表面积', () => {
  render(<BoxNet length={4} width={3} height={2} unit="cm" />);
  // 6 个面尺寸:2 × (lw + lh + wh) = 2 × (12 + 8 + 6) = 52
  expect(screen.getByText(/52/)).toBeInTheDocument();
});

test('点 ▶ "折起来" 切换到 folded phase', async () => {
  render(<BoxNet length={3} width={2} height={2} />);
  await userEvent.click(screen.getByRole('button', { name: /折起来|▶/ }));
  expect(screen.getByTestId('box-net')).toHaveAttribute('data-phase', 'folded');
});

test('data-testid="box-net"', () => {
  render(<BoxNet length={2} width={2} height={2} />);
  expect(screen.getByTestId('box-net')).toBeInTheDocument();
});
```

- [ ] **Step 2** 跑 → 红。

- [ ] **Step 3** 写 `src/widgets/BoxNet.tsx`:

```tsx
import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'boxNet' }>, 'kind'>;

const S = 18; // 每单位长度 px

export function BoxNet({ length, width, height, unit = 'cm' }: Props) {
  const [phase, setPhase] = useState<'flat' | 'folded'>('flat');
  
  const surfaceArea = 2 * (length * width + length * height + width * height);
  
  // 展开图布局(十字形):
  //         [Top:    L×W]
  // [Left:  [Front:  L×H] [Right: [Back: 
  //  W×H]                   W×H]   L×H]
  //         [Bottom: L×W]
  
  // 中心 = Front 面;以 length=L、height=H、width=W 计算
  const cx = 200, cy = 140;
  const fx = cx - (length * S) / 2, fy = cy - (height * S) / 2;
  const tx = fx,         ty = fy - width * S;
  const bx = fx,         by = fy + height * S;
  const lx = fx - width * S, ly = fy;
  const rx = fx + length * S, ry = fy;
  const bbx = rx + width * S, bby = fy;
  
  const opacity = phase === 'folded' ? 0.3 : 1;
  const transform = phase === 'folded' ? `scale(0.5)` : 'scale(1)';
  
  return (
    <div className="widget box-net" data-testid="box-net" data-phase={phase}>
      <svg viewBox="0 0 420 320" style={{ width: '100%', maxWidth: 420, height: 'auto', display: 'block', margin: '0 auto' }} role="img" aria-label="长方体展开图">
        <g style={{ transition: 'transform 700ms, opacity 700ms', opacity, transformOrigin: `${cx}px ${cy}px`, transform }}>
          {/* Front */}
          <rect x={fx} y={fy} width={length * S} height={height * S} fill="rgba(66,165,245,0.4)" stroke="#444" />
          <text x={fx + length * S / 2} y={fy + height * S / 2 + 4} textAnchor="middle" fontSize="10" fill="#222">{length}×{height}={length * height}</text>
          {/* Top */}
          <rect x={tx} y={ty} width={length * S} height={width * S} fill="rgba(255,209,102,0.4)" stroke="#444" />
          <text x={tx + length * S / 2} y={ty + width * S / 2 + 4} textAnchor="middle" fontSize="10" fill="#222">{length}×{width}={length * width}</text>
          {/* Bottom */}
          <rect x={bx} y={by} width={length * S} height={width * S} fill="rgba(255,209,102,0.4)" stroke="#444" />
          <text x={bx + length * S / 2} y={by + width * S / 2 + 4} textAnchor="middle" fontSize="10" fill="#222">{length}×{width}={length * width}</text>
          {/* Left */}
          <rect x={lx} y={ly} width={width * S} height={height * S} fill="rgba(38,166,154,0.4)" stroke="#444" />
          <text x={lx + width * S / 2} y={ly + height * S / 2 + 4} textAnchor="middle" fontSize="10" fill="#222">{width}×{height}={width * height}</text>
          {/* Right */}
          <rect x={rx} y={ry} width={width * S} height={height * S} fill="rgba(38,166,154,0.4)" stroke="#444" />
          <text x={rx + width * S / 2} y={ry + height * S / 2 + 4} textAnchor="middle" fontSize="10" fill="#222">{width}×{height}={width * height}</text>
          {/* Back(在 Right 右边) */}
          <rect x={bbx} y={bby} width={length * S} height={height * S} fill="rgba(66,165,245,0.4)" stroke="#444" />
          <text x={bbx + length * S / 2} y={bby + height * S / 2 + 4} textAnchor="middle" fontSize="10" fill="#222">{length}×{height}={length * height}</text>
        </g>
        {phase === 'folded' && (
          <text x={cx} y={cy + 20} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--accent)">↑ 折起来就是长方体</text>
        )}
      </svg>
      <p style={{ textAlign: 'center', marginTop: 4, fontWeight: 700, color: 'var(--accent)' }}>
        表面积 = 2 × ({length}×{width} + {length}×{height} + {width}×{height}) = 2 × {length * width + length * height + width * height} = {surfaceArea} {unit}²
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={() => setPhase('folded')} disabled={phase === 'folded'}>▶ 折起来</button>
        <button onClick={() => setPhase('flat')} disabled={phase === 'flat'}>⟲ 摊开</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4-5**: 测试 + commit `feat(widgets): add BoxNet (surface area unfolding)`。

---

## Task 5: BoxNet 接派发器

- [ ] 加 test + import + case 'boxNet'。Commit `feat(widgets): wire BoxNet`。

---

## Task 6: VolumeFill widget(TDD)

**Files:** `src/widgets/VolumeFill.tsx` + test

- [ ] **Step 1** 测试:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VolumeFill } from './VolumeFill';

test('显示容器尺寸和总体积', () => {
  render(<VolumeFill container={{ length: 4, width: 3, height: 2 }} fillType="water" unit="cm" />);
  expect(screen.getByText(/24/)).toBeInTheDocument();
});

test('点"注满"切到 phase=filled', async () => {
  render(<VolumeFill container={{ length: 2, width: 2, height: 2 }} fillType="water" />);
  await userEvent.click(screen.getByRole('button', { name: /注满|▶/ }));
  expect(screen.getByTestId('volume-fill')).toHaveAttribute('data-phase', 'filled');
});

test('data-testid="volume-fill"', () => {
  render(<VolumeFill container={{ length: 2, width: 2, height: 2 }} fillType="cubes" />);
  expect(screen.getByTestId('volume-fill')).toBeInTheDocument();
});
```

- [ ] **Step 2** 红。

- [ ] **Step 3** 写 `src/widgets/VolumeFill.tsx`(2D 侧视图;容器是透明矩形;填充用 CSS height 动画):

```tsx
import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'volumeFill' }>, 'kind'>;

export function VolumeFill({ container, fillType, unit = 'cm' }: Props) {
  const [phase, setPhase] = useState<'empty' | 'filled'>('empty');
  const volume = container.length * container.width * container.height;
  
  // 2D 侧视图:宽 length × 高 height(忽略 width 维度,视觉上)
  const W = 220, H = 160, padX = 20, padY = 20;
  const cw = W - padX * 2, ch = H - padY * 2;
  const fillH = phase === 'filled' ? ch : 0;
  
  const fillColor = fillType === 'water' ? 'rgba(66,165,245,0.6)' : 'rgba(255,209,102,0.6)';
  
  return (
    <div className="widget volume-fill" data-testid="volume-fill" data-phase={phase} style={{ textAlign: 'center' }}>
      <svg viewBox={`0 0 ${W} ${H + 50}`} style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }} role="img" aria-label="容器填充">
        {/* 容器 — 透明三边(底 + 两侧),无顶 */}
        <line x1={padX} y1={padY} x2={padX} y2={padY + ch} stroke="#444" strokeWidth="2" />
        <line x1={padX + cw} y1={padY} x2={padX + cw} y2={padY + ch} stroke="#444" strokeWidth="2" />
        <line x1={padX} y1={padY + ch} x2={padX + cw} y2={padY + ch} stroke="#444" strokeWidth="2" />
        {/* 填充 */}
        <rect x={padX} y={padY + ch - fillH} width={cw} height={fillH} fill={fillColor} stroke="none" style={{ transition: 'height 900ms ease-out, y 900ms ease-out' }} />
        {/* 尺寸标注 */}
        <text x={padX + cw / 2} y={padY + ch + 18} textAnchor="middle" fontSize="11" fill="#444">底面:长 × 宽 = {container.length} × {container.width} = {container.length * container.width} {unit}²</text>
        <text x={padX - 10} y={padY + ch / 2} textAnchor="end" fontSize="11" fill="#444">高 = {container.height} {unit}</text>
      </svg>
      <p style={{ marginTop: 4, fontWeight: 700, color: 'var(--accent)' }}>
        容积 = 长 × 宽 × 高 = {container.length} × {container.width} × {container.height} = <strong>{volume} {unit}³</strong>
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={() => setPhase('filled')} disabled={phase === 'filled'}>▶ 注满</button>
        <button onClick={() => setPhase('empty')} disabled={phase === 'empty'}>⟲ 倒空</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4-5**: 测试 + commit `feat(widgets): add VolumeFill (container fill illustration)`。

---

## Task 7: VolumeFill 接派发器

- [ ] 加 test + import + case 'volumeFill'。Commit `feat(widgets): wire VolumeFill`。

---

## Task 8: JourneyAnimator widget(TDD)

**Files:** `src/widgets/JourneyAnimator.tsx` + test

- [ ] **Step 1** 测试:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JourneyAnimator } from './JourneyAnimator';

const props = {
  mode: 'meeting' as const,
  carA: { name: '小红', startX: 0, speed: 4, direction: 1 as const },
  carB: { name: '小明', startX: 20, speed: 1, direction: -1 as const },
  durationSec: 4,
  trackLength: 24,
  unit: '千米',
};

test('显示两小车名字', () => {
  render(<JourneyAnimator {...props} />);
  expect(screen.getByText('小红')).toBeInTheDocument();
  expect(screen.getByText('小明')).toBeInTheDocument();
});

test('点 ▶ 播放 → phase=playing', async () => {
  render(<JourneyAnimator {...props} />);
  await userEvent.click(screen.getByRole('button', { name: /▶|播放/ }));
  expect(screen.getByTestId('journey-animator')).toHaveAttribute('data-phase', 'playing');
});

test('data-testid="journey-animator"', () => {
  render(<JourneyAnimator {...props} />);
  expect(screen.getByTestId('journey-animator')).toBeInTheDocument();
});
```

- [ ] **Step 2** 红。

- [ ] **Step 3** 写 `src/widgets/JourneyAnimator.tsx`:

```tsx
import { useEffect, useRef, useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'journeyAnimator' }>, 'kind'>;

const W = 380, H = 130, trackY = 70, padX = 20;

export function JourneyAnimator({ mode, carA, carB, durationSec, trackLength, unit = '千米' }: Props) {
  const [phase, setPhase] = useState<'rest' | 'playing' | 'done'>('rest');
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  
  const innerW = W - padX * 2;
  const pixelPerUnit = innerW / trackLength;
  
  const aPosNow = carA.startX + carA.direction * carA.speed * elapsed;
  const bPosNow = carB ? carB.startX + carB.direction * carB.speed * elapsed : 0;
  
  function play() {
    setPhase('playing');
    setElapsed(0);
    startRef.current = null;
    const step = (t: number) => {
      if (startRef.current === null) startRef.current = t;
      const dt = (t - startRef.current) / 1000;
      if (dt >= durationSec) {
        setElapsed(durationSec);
        setPhase('done');
        rafRef.current = null;
        return;
      }
      setElapsed(dt);
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }
  
  function reset() {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    startRef.current = null;
    setElapsed(0);
    setPhase('rest');
  }
  
  useEffect(() => () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); }, []);
  
  const toX = (pos: number) => padX + pos * pixelPerUnit;
  
  return (
    <div className="widget journey-animator" data-testid="journey-animator" data-phase={phase}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block', margin: '0 auto' }} role="img" aria-label="行程动画">
        {/* track */}
        <line x1={padX} y1={trackY} x2={W - padX} y2={trackY} stroke="#888" strokeWidth="2" />
        {/* tick marks */}
        {Array.from({ length: trackLength + 1 }, (_, i) => (
          <g key={i}>
            <line x1={toX(i)} y1={trackY - 4} x2={toX(i)} y2={trackY + 4} stroke="#888" />
            {i % Math.max(1, Math.floor(trackLength / 6)) === 0 && (
              <text x={toX(i)} y={trackY + 18} textAnchor="middle" fontSize="10" fill="#666">{i}</text>
            )}
          </g>
        ))}
        {/* Car A */}
        <g style={{ transition: phase === 'playing' ? 'none' : 'transform 200ms' }}>
          <circle cx={toX(aPosNow)} cy={trackY - 12} r="8" fill="var(--accent)" />
          <text x={toX(aPosNow)} y={trackY - 22} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">{carA.name}</text>
        </g>
        {/* Car B */}
        {carB && (
          <g>
            <circle cx={toX(bPosNow)} cy={trackY - 12} r="8" fill="var(--warn)" />
            <text x={toX(bPosNow)} y={trackY - 22} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--warn)">{carB.name}</text>
          </g>
        )}
        {/* 时间显示 */}
        <text x={W / 2} y={H - 5} textAnchor="middle" fontSize="12" fill="#444">已过 {elapsed.toFixed(1)} 秒,{carA.name}在 {aPosNow.toFixed(1)}{carB && `, ${carB.name}在 ${bPosNow.toFixed(1)}`}</text>
      </svg>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={play} disabled={phase === 'playing'}>▶ 播放</button>
        <button onClick={reset} disabled={phase === 'rest'}>⟲ 重头</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4-5**: 测试 + commit `feat(widgets): add JourneyAnimator (motion problem visualizer)`。

---

## Task 9: JourneyAnimator 接派发器

- [ ] 加 test + case 'journeyAnimator'。Commit `feat(widgets): wire JourneyAnimator`。

---

## Task 10: CubeStacking figure(TDD)

**Files:** `src/components/figures/CubeStacking.tsx` + test

- [ ] **Step 1** 测试:

```tsx
import { render, screen } from '@testing-library/react';
import { CubeStacking } from './CubeStacking';

test('显示 rows × cols × layers = total 公式', () => {
  render(<CubeStacking rows={3} cols={2} layers={2} unit="cm" />);
  expect(screen.getByText(/3\s*×\s*2\s*×\s*2.*=.*12/)).toBeInTheDocument();
});

test('data-testid="figure-cubeStacking"', () => {
  render(<CubeStacking rows={2} cols={2} layers={2} unit="cm" />);
  expect(screen.getByTestId('figure-cubeStacking')).toBeInTheDocument();
});
```

- [ ] **Step 2** 红。

- [ ] **Step 3** 写 `src/components/figures/CubeStacking.tsx`(简化 isometric — 用 SVG 矩形阵列模拟立方体堆;不做真 3D):

```tsx
import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'cubeStacking' }>, 'type'>;

const S = 16; // 每方块边长(px)

function isoX(c: number, l: number) { return c * S + l * S * Math.cos(Math.PI / 6); }
function isoY(c: number, r: number, l: number) { return r * S - l * S * Math.sin(Math.PI / 6); }

export function CubeStacking({ rows, cols, layers, unit, label }: Props) {
  const total = rows * cols * layers;
  // 计算 viewBox
  const xs: number[] = [], ys: number[] = [];
  for (let l = 0; l <= layers; l++) for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
    xs.push(isoX(c, l)); ys.push(isoY(c, r, l));
  }
  const minX = Math.min(...xs) - 10, maxX = Math.max(...xs) + 80;
  const minY = Math.min(...ys) - 10, maxY = Math.max(...ys) + 30;
  
  // 渲染每个单位方块的 3 个可见面
  const cubes: JSX.Element[] = [];
  for (let l = 0; l < layers; l++) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x0 = isoX(c, l), y0 = isoY(c, r, l);
        const x1 = isoX(c + 1, l), y1 = isoY(c + 1, r, l);
        const x2 = isoX(c + 1, l + 1), y2 = isoY(c + 1, r, l + 1);
        const x3 = isoX(c, l + 1), y3 = isoY(c, r, l + 1);
        // top
        const tx0 = isoX(c, l), ty0 = isoY(c, r, l);
        const tx1 = isoX(c + 1, l), ty1 = isoY(c + 1, r, l);
        const tx2 = isoX(c + 1, l + 1), ty2 = isoY(c + 1, r, l + 1);
        const tx3 = isoX(c, l + 1), ty3 = isoY(c, r, l + 1);
        const top = `${tx0},${isoY(c, r, l) - S * Math.sin(Math.PI / 6) * 0} ` +
                    `${tx1},${ty1} ${tx2},${ty2} ${tx3},${ty3}`;
        const animDelay = (r * cols * layers + c * layers + l) * 40;
        cubes.push(
          <g key={`${l}-${r}-${c}`} style={{ animation: `cube-pop 300ms ease-out both`, animationDelay: `${animDelay}ms` }}>
            <polygon points={`${x0},${y0} ${x1},${y1} ${x2},${y2} ${x3},${y3}`} fill="rgba(66,165,245,0.45)" stroke="#444" strokeWidth="0.6" />
          </g>
        );
      }
    }
  }
  
  return (
    <div className="figure figure-cube-stacking" data-testid="figure-cubeStacking" style={{ textAlign: 'center' }}>
      <svg viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`} style={{ width: '100%', maxWidth: 320, height: 'auto' }} role="img" aria-label="单位方块堆叠">
        {cubes}
      </svg>
      <p style={{ fontSize: 13, color: 'var(--ink)', marginTop: 4 }}>
        {label && `${label}:`}{rows} × {cols} × {layers} = <strong>{total}</strong> 个 1 {unit}³ 的单位方块
      </p>
    </div>
  );
}
```

(注:`@keyframes cube-pop { from { opacity: 0; transform: scale(0.5); } to { opacity: 1; transform: scale(1); } }` 加到 styles.css。)

- [ ] **Step 4** styles.css 加 keyframes:

```css
@keyframes cube-pop { from { opacity: 0; transform: scale(0.5); } to { opacity: 1; transform: scale(1); } }
```

- [ ] **Step 5** 测试 + commit `feat(figures): add CubeStacking (unit cube tower)`。

---

## Task 11: UnitConversion3D figure(TDD)

**Files:** `src/components/figures/UnitConversion3D.tsx` + test

- [ ] **Step 1** 测试:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UnitConversion3D } from './UnitConversion3D';

test('显示大单位 / 小单位文字', () => {
  render(<UnitConversion3D bigSide={1} bigUnit="m" smallSide={100} smallUnit="cm" />);
  expect(screen.getByText(/1 m³/)).toBeInTheDocument();
});

test('点放大,显示小方块密集网格', async () => {
  render(<UnitConversion3D bigSide={1} bigUnit="m" smallSide={100} smallUnit="cm" />);
  await userEvent.click(screen.getByRole('button', { name: /放大|🔍/ }));
  expect(screen.getByText(/1\s*000\s*000|1000000/)).toBeInTheDocument();
});

test('data-testid="figure-unitConversion3D"', () => {
  render(<UnitConversion3D bigSide={1} bigUnit="m" smallSide={100} smallUnit="cm" />);
  expect(screen.getByTestId('figure-unitConversion3D')).toBeInTheDocument();
});
```

- [ ] **Step 2** 红。

- [ ] **Step 3** 写 `src/components/figures/UnitConversion3D.tsx`:

```tsx
import { useState } from 'react';
import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'unitConversion3D' }>, 'type'>;

const W = 240, H = 200;

// Iso 投影简化(同 Cuboid3D)
function iso(c: number, r: number, l: number, S: number) {
  return { x: c * S + l * S * 0.5, y: r * S - l * S * 0.4 };
}

export function UnitConversion3D({ bigSide, bigUnit, smallSide, smallUnit, label }: Props) {
  const [zoomedIn, setZoomedIn] = useState(false);
  // 大单位的 cube 边长 = 60px(rendered);zoomed 时 grid = 10x10x10(只画 10,虽然实际 100)
  const gridN = zoomedIn ? 10 : 1;
  const cubeSize = 60;
  const subSize = cubeSize / gridN;
  
  const totalSmall = Math.pow(smallSide, 3); // e.g. 100^3 = 1,000,000
  
  const cubes: JSX.Element[] = [];
  for (let l = 0; l < gridN; l++) {
    for (let r = 0; r < gridN; r++) {
      for (let c = 0; c < gridN; c++) {
        // 只画可见外层 + 一些代表性内层
        const onSurface = l === 0 || l === gridN - 1 || r === 0 || r === gridN - 1 || c === 0 || c === gridN - 1;
        if (!onSurface && gridN > 1) continue; // 内部不画
        const p0 = iso(c, r, l, subSize);
        const p1 = iso(c + 1, r, l, subSize);
        const p2 = iso(c + 1, r, l + 1, subSize);
        const p3 = iso(c, r, l + 1, subSize);
        cubes.push(<polygon key={`${l}-${r}-${c}`} points={`${p0.x},${p0.y} ${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`} fill={zoomedIn ? "rgba(66,165,245,0.3)" : "rgba(66,165,245,0.5)"} stroke="#444" strokeWidth="0.5" />);
      }
    }
  }
  
  return (
    <div className="figure figure-unit-conversion-3d" data-testid="figure-unitConversion3D" style={{ textAlign: 'center' }}>
      {label && <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>{label}</p>}
      <svg viewBox={`-20 -40 ${W} ${H}`} style={{ width: '100%', maxWidth: W, height: 'auto' }} role="img" aria-label="3D 单位换算">
        {cubes}
      </svg>
      <p style={{ fontWeight: 700, marginTop: 4 }}>
        {!zoomedIn
          ? <>1 个大方块 = <strong>{bigSide} {bigUnit}³ ({bigSide}{bigUnit} × {bigSide}{bigUnit} × {bigSide}{bigUnit})</strong></>
          : <>1 大方块里有 <strong>{smallSide} × {smallSide} × {smallSide} = {totalSmall.toLocaleString()} 个 1 {smallUnit}³</strong></>
        }
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 6 }}>
        <button onClick={() => setZoomedIn(true)} disabled={zoomedIn}>🔍 放大看里面</button>
        <button onClick={() => setZoomedIn(false)} disabled={!zoomedIn}>⟲ 缩回去</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4-5**: 测试 + commit `feat(figures): add UnitConversion3D (m³ ↔ cm³ illustration)`。

---

## Task 12: ExplainSection 加 2 新 figure 派发

- [ ] 改 `ExplainSection.tsx` switch 加 case 'cubeStacking' 和 'unitConversion3D';加 imports;测试加 2 case。Commit `feat(components): ExplainSection dispatches cubeStacking + unitConversion3D`。

---

## Tasks 13-18: 五下 6 个 unit 骨架 + 加入 course

为了减少 task 数,把 6 个 unit 骨架合并成 1 task:

**Task 13**: 一次性创建 6 个空 unit-g5b-* 目录及 index.ts,全部加入 `course.units`。

- [ ] **Steps**:
  - 创建 `src/data/unit-g5b-review/index.ts`(review),`unit-g5b-negatives2/`(negatives2),`unit-g5b-equation-apps/`(equationApps),`unit-g5b-volume/`(volume),`unit-g5b-problems/`(problems),`unit-g5b-review-final/`(reviewFinal)。每个 index.ts 形如:

```ts
import type { Unit } from '../../lib/types';
export const unitG5bReview: Unit = {
  id: 'g5b-review',
  title: '复习与提高(五下)',
  intro: '五年级下学期开学先把上学期最容易掉的几个点温习一下:小数四则混合运算、用方程解的应用题、面积估测,以及新内容因数与倍数。',
  concepts: [],
};
```
  - 类似地建另外 5 个(`unitG5bNegatives2`, `unitG5bEquationApps`, `unitG5bVolume`, `unitG5bProblems`, `unitG5bReviewFinal`),title 分别为「正数和负数(进阶)」、「简易方程(二)— 列方程应用」、「几何小实践 — 体积与表面积」、「问题解决」、「总复习(五下)」。

  - 修改 `src/data/index.ts` 把 6 个 unit 加进 `course.units` 数组(放在 `unitProbability` 后)。

  - tsc + tests + build pass。Commit `feat(data): add 6 grade-5b empty unit skeletons to course`。

---

## 概念内容任务说明(Tasks 14-36)

后面 23 个 concept 任务,每个任务**通过子代理实现**,要求:

每个 concept 任务都给子代理这 7 个要素:
1. **文件路径**(create)
2. **export name**(`conceptXxx`)
3. **id**(kebab-case)
4. **title**(中文短标题)
5. **goal**(一句话学完要会)
6. **scenario.text**(2-4 句生活情境,优先上海/孩子的场景)
7. **explain**(3-5 个 block,**包括至少 2 个 inline animated figure** — 用现有的 directionPair / thermometerMini / numberLineMini / altitudeMini 或新的 cubeStacking / unitConversion3D)
8. **demo widget**(1 个主交互演示)
9. **8 道练习**(6 base + 2 plus,含 1-2 道陷阱题)
10. **reflectPrompt**

格式参照 5上 的 `src/data/unit-negatives/concept-1-why-negatives.ts`(完整模板)。

下面 23 个 concept 列表 + 每个的具体 spec(广度 ≈ 5 上 概念,但每个 explain **必须用 ≥ 2 个 figure**,达成"每概念多动画"目标):

### 五下 单元 1:复习与提高(4 概念)

**Task 14 — `concept-1-mixed-decimals.ts`** 小数四则混合运算复习
- goal:整理小数四则运算的优先级 + 巧用运算定律 + 避坑(忘 ÷2 等)
- scenario:学期初先把小数的"四则混合"复习一遍,这次重点是"看结构再下手"。
- explain blocks(≥2 figure):用 numberLineMini 显示算式跳点示意 / 用 directionPair 演示"逆向操作" / 表格列优先级口诀
- demo widget:复用 DecimalPointShifter
- 8 题:含 1.25×6×4 巧算(逆用结合律)、9.9×7 巧算(逆用分配律)、混合运算优先级题、负数情境(用 5上 知识铺垫)

**Task 15 — `concept-2-factors-multiples.ts`** 因数与倍数(全新)
- goal:理解因数、倍数、公因数、公倍数的概念
- scenario:用糖果分组、地砖排队等情境
- explain blocks:numberLineMini 列因数倍数;directionPair 演示"a 是 b 的因数 ↔ b 是 a 的倍数"
- demo widget:ScenarioCards(每张卡:一组数,选最大公因数 / 最小公倍数)
- 8 题:基础因数倍数找、公因数公倍数、奇偶数性质

**Task 16 — `concept-3-area-estimation.ts`** 面积估测复习
- goal:复习 5上 几何小实践的面积估测;为 5下 体积单元做铺垫
- scenario:估算上海某建筑的面积、估算菜地面积
- explain blocks:numberLineMini 显示数轴上的近似 / altitudeMini 复用
- demo widget:复用 ShapeMorph(parallelogramToRect)
- 8 题:估算、单位换算、复合图形面积

**Task 17 — `concept-4-natural-numbers.ts`** 自然数性质综合复习
- goal:自然数的性质、数位、读写、近似数(四舍五入)
- scenario:上海地铁某线路里程数、人口统计读法
- explain blocks:numberLineMini 大数轴 / 表格列数位
- demo widget:复用 NumberLine 或 ScenarioCards
- 8 题:大数读写、四舍五入、数位拆分

### 五下 单元 2:正数和负数(进阶)(4 概念)

**Task 18 — `concept-1-deeper-number-line.ts`** 数轴的进一步认识
- goal:数轴是用来表示所有"有大有小、有正有负"的数的工具;读数轴上任意点
- scenario:温度计读数、海拔图、利润表
- explain blocks:**2-3 个 numberLineMini**(不同范围/不同步长)、thermometerMini 复用
- demo widget:复用 NumberLine(扩展范围 -20..20)
- 8 题:读数轴、画数轴、找数

**Task 19 — `concept-2-distance-on-axis.ts`** 数轴上的距离(绝对值雏形)
- goal:理解一个数到 0 的"距离"(== 它的绝对值,雏形概念,不正式定义),知道 -3 和 +3 离 0 一样远
- scenario:温度从 0℃ 往两边各走多少
- explain blocks:numberLineMini(对称模式,加 ▶ 播放)、directionPair
- demo widget:NumberLine + 目标距离挑战
- 8 题:找离 0 距离为 5 的所有数、比较绝对值

**Task 20 — `concept-3-add-sub-with-negatives.ts`** 正负数的加减(情境)
- goal:在情境里做正负数加减,不正式给规则(规则在初中)
- scenario:银行账户存取、温度变化、海拔上下
- explain blocks:directionPair(收入支出对)、numberLineMini(跳点演示加减)
- demo widget:复用 MoneyLedger
- 8 题:简单加减情境题、表格累加

**Task 21 — `concept-4-real-world-applications.ts`** 综合应用
- goal:复杂的正负数生活应用;读图分析
- scenario:股市涨跌、气温日历、电梯故事
- explain blocks:altitudeMini、numberLineMini
- demo widget:ScenarioCards(扩展卡组)
- 8 题:综合应用,含 1 个长情境多步骤

### 五下 单元 3:简易方程(二)— 列方程应用(4 概念)

**Task 22 — `concept-1-meeting-problems.ts`** 行程问题:相遇
- goal:两人相向而行,用方程求相遇时间或一人的速度
- scenario:小明小红从家出发相向走
- explain blocks:**JourneyAnimator** 在 explain 段就出现(只放,▶ 看一次);+ 表格列等量关系
- demo widget:JourneyAnimator(meeting mode)
- 8 题:相遇时间求、速度求、距离求

**Task 23 — `concept-2-chasing-problems.ts`** 行程问题:追及
- goal:追及问题,同向出发,慢的先走 / 快的后追
- scenario:火车追汽车、爸爸追小明
- explain blocks:JourneyAnimator(chasing)、numberLineMini
- demo widget:JourneyAnimator(chasing mode)
- 8 题:追上时间、追上距离、相对速度

**Task 24 — `concept-3-work-problems.ts`** 工程问题
- goal:几个人合作做工(单位 1)
- scenario:工人修路、姐妹打字
- explain blocks:directionPair(独做 vs 合做)、numberLineMini 累计进度
- demo widget:EquationSteps 多步推导
- 8 题:合作时间、单独时间、混合

**Task 25 — `concept-4-geometry-equations.ts`** 几何应用题(用方程)
- goal:已知周长 / 面积 / 体积求边长;用方程而不是死记公式
- scenario:菜地一边比另一边长几米,知周长求两边
- explain blocks:cubeStacking、altitudeMini(类比形状)
- demo widget:EquationSteps
- 8 题:周长/面积/体积反推

### 五下 单元 4:几何小实践 — 体积/表面积/容积(5 概念)

**Task 26 — `concept-1-cuboid-intro.ts`** 长方体的认识
- goal:长方体 6 面、12 棱、8 顶点;3 组对边相等;长宽高三个尺寸
- scenario:鞋盒、文具盒、上海地铁车厢
- explain blocks:**Cuboid3D**(在 explain 段,不可交互或简化版)、cubeStacking(小堆)
- demo widget:Cuboid3D(完整版)
- 8 题:数 棱 / 面 / 顶点、识别长宽高

**Task 27 — `concept-2-surface-area.ts`** 表面积
- goal:6 个面面积之和 = 2(lw + lh + wh)
- scenario:做礼品盒包装纸需要多少
- explain blocks:BoxNet(in explain,小尺寸不可交互或带 ▶) / numberLineMini 显示面积构成
- demo widget:BoxNet
- 8 题:表面积计算、缺一面(没有顶盖的)、立方体特例

**Task 28 — `concept-3-volume.ts`** 体积
- goal:体积 = 长×宽×高;单位 cm³ / m³;为什么这样算(每层多少个 × 几层)
- scenario:鱼缸装多少水、储水罐
- explain blocks:**cubeStacking** ≥ 2 处(2×2×2、3×2×2 等)
- demo widget:Cuboid3D(带 showUnitCubes)
- 8 题:体积计算、立方体特例、反推一边

**Task 29 — `concept-4-volume-units.ts`** 体积单位换算
- goal:1 m³ = 1 000 000 cm³(不是 100!);1 L = 1 dm³ = 1000 cm³ = 1000 mL
- scenario:水桶容量、瓶装水
- explain blocks:**unitConversion3D**(1 m³ ↔ cm³ 演示)、表格列单位阶梯
- demo widget:VolumeFill
- 8 题:单位换算、L↔mL、m³↔cm³、含陷阱(易写 100)

**Task 30 — `concept-5-composite-volume.ts`** 组合体体积
- goal:把组合形状拆成两个或多个长方体,分别算体积再加
- scenario:L 形桌子、阶梯形教室、不规则水槽
- explain blocks:cubeStacking(组合堆)、Cuboid3D 两次
- demo widget:VolumeFill 或多个 Cuboid3D
- 8 题:组合体积、阶梯体、空心体(挖一块)

### 五下 单元 5:问题解决(4 概念)

**Task 31 — `concept-1-journey-deep.ts`** 行程问题综合(相遇/追及深化)
- goal:更复杂的行程题 — 多次相遇、变速
- scenario:循环跑道、列车交错
- explain blocks:JourneyAnimator 出现 2 次
- demo widget:JourneyAnimator
- 8 题:多次相遇、循环、追上后再分

**Task 32 — `concept-2-surface-volume-change.ts`** 表面积/体积的变化
- goal:把一个大长方体切两半,表面积变化怎么算;把两个小立方体拼一起呢
- scenario:豆腐切块、积木拼接
- explain blocks:BoxNet(切前切后)、Cuboid3D
- demo widget:BoxNet 或 Cuboid3D(比较两个)
- 8 题:切割增加面积、拼接减少面积、复合计算

**Task 33 — `concept-3-volume-weight.ts`** 体积与重量
- goal:已知材料密度,从体积算重量;反过来
- scenario:大理石板、铁块、木材
- explain blocks:cubeStacking + 表格列密度
- demo widget:VolumeFill / ScenarioCards
- 8 题:体积→重量、重量→体积

**Task 34 — `concept-4-counting-possibilities.ts`** 可能情况个数
- goal:数清一个事件有几种可能(简单计数:树状图、列表法)
- scenario:衣服搭配、菜单选择
- explain blocks:numberLineMini 列结果、表格列搭配
- demo widget:ScenarioCards(每张卡问"有几种")
- 8 题:简单计数、乘法原理(初步)

### 五下 单元 6:总复习(2 概念)

**Task 35 — `concept-1-numbers-operations.ts`** 数与运算综合
- goal:整数、小数、分数(初步)的运算复习
- scenario:多种生活场景混合
- explain blocks:复用 numberLineMini、directionPair
- demo widget:复用 DecimalPointShifter 或 ScenarioCards
- 8 题:综合计算

**Task 36 — `concept-2-shapes-and-data.ts`** 图形与统计综合
- goal:面积、体积、表面积、统计图、可能性 — 复习要点
- scenario:小学毕业前的总结题
- explain blocks:复用多种 figure
- demo widget:ScenarioCards(综合大题)
- 8 题:综合应用

---

## Task 37: 五下 全单元 走查 + 验收

- [ ] `npm run test:ci && npm run build`,记录总测试数 / build 是否干净
- [ ] `ls src/data/unit-g5b-*` 确认 6 个目录都有
- [ ] 对照 spec §7 验收清单:6 unit 全在 UnitTabs、每概念 ≥ 2 inline figure、薄弱点都覆盖
- [ ] 提交 polish 若有小修

完工后回报最终状态。
