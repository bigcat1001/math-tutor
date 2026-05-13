import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'elevatorFloors' }>, 'kind'>;

export function floorLabel(n: number): string {
  if (n < 0) return `B${-n}`;
  if (n === 0) return '大堂';
  return `${n}楼`;
}

export function ElevatorFloors({ minFloor, maxFloor, start }: Props) {
  const [floor, setFloor] = useState(start);
  const floors: number[] = [];
  for (let f = maxFloor; f >= minFloor; f--) floors.push(f); // 从上到下

  const idxOfCurrent = floors.indexOf(floor); // 第几行
  const totalRows = floors.length;
  // CSS 每行按钮高度大概 44px(min-height),用百分比定位 .elevator-car
  const carTopPct = totalRows > 1 ? (idxOfCurrent / (totalRows - 1)) * 100 : 50;

  return (
    <div className="widget elevator">
      <div className="shaft" style={{ position: 'relative' }}>
        {floors.map((f) => (
          <button
            key={f}
            className={`floor-btn${f === floor ? ' here' : ''}${f < 0 ? ' underground' : ''}`}
            aria-label={floorLabel(f)}
            onClick={() => setFloor(f)}
          >
            {floorLabel(f)}
          </button>
        ))}
        <span className="elevator-car"
              style={{ top: `${carTopPct}%`, transition: 'top 400ms cubic-bezier(.4,.2,.2,1)' }}
              aria-hidden>
          🛗
        </span>
      </div>
      <div className="readout" data-testid="elevator-readout">
        电梯现在停在:{floorLabel(floor)},用一个数表示就是 {floor}
        {floor < 0 && '(地下层,所以是负数)'}
        {floor === 0 && '(大堂就是 0,不上也不下)'}
        {floor > 0 && '(地面以上,所以是正数)'}
      </div>
    </div>
  );
}
