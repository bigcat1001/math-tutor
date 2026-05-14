import { useState, useEffect, useRef, type FC } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'heatExchange' }>, 'kind'>;

function calcEquilibrium(
  mA: number, cA: number, tA: number,
  mB: number, cB: number, tB: number,
): number {
  return (mA * cA * tA + mB * cB * tB) / (mA * cA + mB * cB);
}

function tempToColor(t: number): string {
  // 0-100°C: blue (0) → red (100)
  const clamped = Math.max(0, Math.min(100, t));
  const r = Math.round((clamped / 100) * 220 + 20);
  const b = Math.round(((100 - clamped) / 100) * 220 + 20);
  return `rgb(${r}, 80, ${b})`;
}

export const HeatExchange: FC<Props> = ({ objectA, objectB }) => {
  const [tA, setTA] = useState(objectA.tempC);
  const [tB, setTB] = useState(objectB.tempC);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const finalTemp = calcEquilibrium(
    objectA.mass, objectA.specificHeat, objectA.tempC,
    objectB.mass, objectB.specificHeat, objectB.tempC,
  );

  const stop = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleStart = () => {
    if (running) return;
    setRunning(true);
  };

  const handleReset = () => {
    stop();
    setRunning(false);
    setTA(objectA.tempC);
    setTB(objectB.tempC);
  };

  useEffect(() => {
    if (!running) return;

    intervalRef.current = setInterval(() => {
      setTA(prev => {
        const diff = finalTemp - prev;
        if (Math.abs(diff) < 0.1) return finalTemp;
        return prev + diff * 0.15;
      });
      setTB(prev => {
        const diff = finalTemp - prev;
        if (Math.abs(diff) < 0.1) return finalTemp;
        return prev + diff * 0.15;
      });
    }, 100);

    return () => stop();
  }, [running, finalTemp]);

  // Stop when close enough
  useEffect(() => {
    if (running && Math.abs(tA - finalTemp) < 0.1 && Math.abs(tB - finalTemp) < 0.1) {
      stop();
      setRunning(false);
    }
  }, [tA, tB, running, finalTemp]);

  const W = 360;
  const H = 120;
  const boxW = 110;
  const boxH = 80;

  return (
    <div data-testid="heat-exchange" style={{ width: '100%', maxWidth: W }}>
      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="热传递"
        style={{ display: 'block' }}
      >
        {/* 物体 A */}
        <rect x={20} y={20} width={boxW} height={boxH} rx={6}
          fill={tempToColor(tA)} stroke="#374151" strokeWidth="2"
          style={{ transition: 'fill 0.1s ease-out' }}
        />
        <text x={20 + boxW / 2} y={48} fontSize="14" fill="white" textAnchor="middle" fontWeight="bold">
          {objectA.name}
        </text>
        <text
          x={20 + boxW / 2} y={72}
          fontSize="16" fill="white" textAnchor="middle" fontWeight="bold"
          data-testid="object-a-temp"
        >
          {tA.toFixed(0)}°C
        </text>

        {/* 热传递箭头 */}
        <text x={W / 2} y={H / 2 + 5} fontSize="22" textAnchor="middle" fill="#f59e0b">⇌</text>

        {/* 物体 B */}
        <rect x={W - 20 - boxW} y={20} width={boxW} height={boxH} rx={6}
          fill={tempToColor(tB)} stroke="#374151" strokeWidth="2"
          style={{ transition: 'fill 0.1s ease-out' }}
        />
        <text x={W - 20 - boxW / 2} y={48} fontSize="14" fill="white" textAnchor="middle" fontWeight="bold">
          {objectB.name}
        </text>
        <text
          x={W - 20 - boxW / 2} y={72}
          fontSize="16" fill="white" textAnchor="middle" fontWeight="bold"
          data-testid="object-b-temp"
        >
          {tB.toFixed(0)}°C
        </text>
      </svg>

      {/* 平衡温度信息 */}
      <div style={{ textAlign: 'center', fontSize: 13, marginTop: 4, color: '#374151' }}>
        最终平衡温度：
        <span data-testid="final-temp" style={{ fontWeight: 'bold', color: '#f59e0b' }}>
          {finalTemp.toFixed(1)}°C
        </span>
      </div>

      {/* 按钮 */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 10 }}>
        <button
          onClick={handleStart}
          disabled={running}
          style={{
            padding: '6px 20px', fontSize: 14, borderRadius: 6,
            background: running ? '#d1d5db' : '#f59e0b', color: 'white',
            border: 'none', cursor: running ? 'default' : 'pointer',
          }}
        >
          ▶ 接触
        </button>
        <button
          onClick={handleReset}
          style={{
            padding: '6px 16px', fontSize: 14, borderRadius: 6,
            background: '#6b7280', color: 'white',
            border: 'none', cursor: 'pointer',
          }}
        >
          ⟲
        </button>
      </div>
    </div>
  );
};
