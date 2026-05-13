import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'transformVisualizer' }>, 'kind'>;

function pointsToPolygon(points: [number, number][]) {
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}

function computeTransform(
  mode: Props['mode'],
  config: Props['config'],
): string {
  switch (mode) {
    case 'translation': {
      const dx = config.dx ?? 0;
      const dy = config.dy ?? 0;
      return `translate(${dx}, ${dy})`;
    }
    case 'rotation': {
      const angle = config.angle ?? 90;
      const cx = config.center?.[0] ?? 0;
      const cy = config.center?.[1] ?? 0;
      return `rotate(${angle}, ${cx}, ${cy})`;
    }
    case 'axisSymmetry': {
      const axis = config.axis ?? 'y';
      if (axis === 'y') return 'scale(-1, 1) translate(-300, 0)';
      return 'scale(1, -1) translate(0, -300)';
    }
    case 'centerSymmetry': {
      const cx = config.center?.[0] ?? 150;
      const cy = config.center?.[1] ?? 150;
      return `rotate(180, ${cx}, ${cy})`;
    }
    default:
      return '';
  }
}

const MODE_LABELS: Record<Props['mode'], string> = {
  translation: '平移',
  rotation: '旋转',
  axisSymmetry: '轴对称',
  centerSymmetry: '中心对称',
};

export function TransformVisualizer({ mode, points, config }: Props) {
  const [active, setActive] = useState(false);

  const transform = computeTransform(mode, config);
  const label = MODE_LABELS[mode];

  return (
    <div data-testid="transform-visualizer" style={{ padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
      <div style={{ textAlign: 'center', marginBottom: 8, color: '#666', fontSize: 14 }}>
        变换类型：<strong>{label}</strong>
      </div>

      <svg
        width="300"
        height="300"
        viewBox="0 0 300 300"
        style={{ display: 'block', margin: '0 auto', background: '#f9f9f9', border: '1px solid #eee', borderRadius: 4 }}
      >
        {/* 网格参考线 */}
        <line x1="150" y1="0" x2="150" y2="300" stroke="#ddd" strokeWidth="1" />
        <line x1="0" y1="150" x2="300" y2="150" stroke="#ddd" strokeWidth="1" />

        {/* 原始图形 */}
        <polygon
          data-testid="original-shape"
          points={pointsToPolygon(points)}
          fill="#4488ff33"
          stroke="#4488ff"
          strokeWidth="2"
        />

        {/* 变换后图形 — 仅在 active 后显示 */}
        {active && (
          <polygon
            data-testid="transformed-shape"
            points={pointsToPolygon(points)}
            transform={transform}
            fill="#ff884433"
            stroke="#ff8844"
            strokeWidth="2"
            style={{
              transition: 'opacity 1s ease-out',
              opacity: 1,
            }}
          />
        )}
      </svg>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
        <button onClick={() => setActive(true)} disabled={active}>▶ 演示{label}</button>
        <button onClick={() => setActive(false)}>⟲</button>
      </div>
    </div>
  );
}
