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
  for (let f = maxFloor; f >= minFloor; f--) floors.push(f); // 从高到低排，符合直觉

  return (
    <div className="widget elevator">
      <div className="shaft">
        {floors.map((f) => (
          <button
            key={f}
            aria-label={floorLabel(f)}
            className={`floor-btn${f === floor ? ' here' : ''}${f < 0 ? ' underground' : ''}`}
            onClick={() => setFloor(f)}
          >
            {floorLabel(f)} {f === floor ? '🛗' : ''}
          </button>
        ))}
      </div>
      <div className="readout" data-testid="elevator-readout">
        电梯现在停在：{floorLabel(floor)}，用一个数表示就是 {floor}
        {floor < 0 && '（地下层，所以是负数）'}
        {floor === 0 && '（大堂就是 0，不上也不下）'}
        {floor > 0 && '（地面以上，所以是正数）'}
      </div>
    </div>
  );
}
