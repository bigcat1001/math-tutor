import { useEffect, useRef, useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'journeyAnimator' }>, 'kind'>;

const W = 380, H = 130, trackY = 70, padX = 20;

export function JourneyAnimator({ mode: _mode, carA, carB, durationSec, trackLength, unit = '千米' }: Props) {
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
        <g>
          <circle cx={toX(aPosNow)} cy={trackY - 12} r="8" fill="var(--accent)" />
          <text x={toX(aPosNow)} y={trackY - 22} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">{carA.name}</text>
        </g>
        {/* Car B */}
        {carB && (
          <g>
            <circle cx={toX(bPosNow)} cy={trackY - 12} r="8" fill="var(--warn, #f59e0b)" />
            <text x={toX(bPosNow)} y={trackY - 22} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--warn, #f59e0b)">{carB.name}</text>
          </g>
        )}
        {/* 时间/位置 读出 */}
        <text x={W / 2} y={H - 5} textAnchor="middle" fontSize="12" fill="#444">
          {`已过 ${elapsed.toFixed(1)} 秒，${carA.name} 在 ${aPosNow.toFixed(1)} ${unit}${carB ? `，${carB.name} 在 ${bPosNow.toFixed(1)} ${unit}` : ''}`}
        </text>
      </svg>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={play} disabled={phase === 'playing'}>▶ 播放</button>
        <button onClick={reset} disabled={phase === 'rest'}>⟲ 重头</button>
      </div>
    </div>
  );
}
