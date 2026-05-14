import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'circuitMini' }>, 'type'>;

type Component = Props['components'][number];

// SVG 240x120; layout: components spread horizontally, wires connect top+bottom rails
const W = 240, H = 120;
const RAIL_Y_TOP = 25, RAIL_Y_BOT = 95;
const COMP_H = RAIL_Y_BOT - RAIL_Y_TOP; // 70

function Battery({ x, closed: _closed }: { x: number; closed?: boolean }) {
  const cx = x + 20, top = RAIL_Y_TOP, bot = RAIL_Y_BOT;
  return (
    <g data-testid="circuit-battery">
      <line x1={cx} y1={top} x2={cx} y2={top + 12} stroke="#333" strokeWidth={2} />
      <line x1={cx - 10} y1={top + 12} x2={cx + 10} y2={top + 12} stroke="#e53935" strokeWidth={3} />
      <line x1={cx - 6} y1={top + 17} x2={cx + 6} y2={top + 17} stroke="#333" strokeWidth={1.5} />
      <text x={cx + 12} y={top + 14} fontSize={9} fill="#e53935">+</text>
      <text x={cx + 12} y={top + 21} fontSize={9} fill="#333">-</text>
      <line x1={cx} y1={top + 17} x2={cx} y2={bot} stroke="#333" strokeWidth={2} />
    </g>
  );
}

function Bulb({ x, closed }: { x: number; closed?: boolean }) {
  const cx = x + 20, cy = (RAIL_Y_TOP + RAIL_Y_BOT) / 2;
  const lit = closed === true;
  return (
    <g data-testid="circuit-bulb">
      <line x1={cx} y1={RAIL_Y_TOP} x2={cx} y2={cy - 16} stroke="#333" strokeWidth={2} />
      <circle cx={cx} cy={cy} r={14} fill={lit ? '#fff176' : '#fafafa'} stroke="#ff8f00" strokeWidth={2} />
      {/* filament */}
      <path d={`M${cx - 6},${cy + 4} Q${cx},${cy - 6} ${cx + 6},${cy + 4}`}
            fill="none" stroke={lit ? '#e65100' : '#bdbdbd'} strokeWidth={1.5} />
      {lit && <circle cx={cx} cy={cy} r={18} fill="rgba(255,235,59,0.25)" />}
      <line x1={cx} y1={cy + 14} x2={cx} y2={RAIL_Y_BOT} stroke="#333" strokeWidth={2} />
    </g>
  );
}

function Switch({ x, closed }: { x: number; closed?: boolean }) {
  const cx = x + 20, cy = (RAIL_Y_TOP + RAIL_Y_BOT) / 2;
  return (
    <g data-testid="circuit-switch">
      <line x1={cx} y1={RAIL_Y_TOP} x2={cx} y2={cy - 10} stroke="#333" strokeWidth={2} />
      <circle cx={cx} cy={cy - 10} r={3} fill="#555" />
      {closed
        ? <line x1={cx} y1={cy - 10} x2={cx} y2={cy + 10} stroke="#555" strokeWidth={2} />
        : <line x1={cx} y1={cy - 10} x2={cx + 14} y2={cy - 22} stroke="#555" strokeWidth={2} />
      }
      <circle cx={cx} cy={cy + 10} r={3} fill="#555" />
      <line x1={cx} y1={cy + 10} x2={cx} y2={RAIL_Y_BOT} stroke="#333" strokeWidth={2} />
    </g>
  );
}

function Wire({ x }: { x: number }) {
  return (
    <g data-testid="circuit-wire">
      <line x1={x} y1={RAIL_Y_TOP} x2={x + 40} y2={RAIL_Y_TOP} stroke="#333" strokeWidth={2} />
    </g>
  );
}

export function CircuitMini({ components, isClosed }: Props) {
  const compWidth = 40;
  const totalW = components.length * compWidth;
  const startX = (W - totalW) / 2;

  const xs = components.map((_, i) => startX + i * compWidth);
  const endX = startX + totalW;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      data-testid="figure-circuitMini"
      aria-label="简单电路示意图"
      style={{ display: 'block', margin: '8px auto' }}
    >
      {/* top wire */}
      <line x1={startX} y1={RAIL_Y_TOP} x2={endX} y2={RAIL_Y_TOP} stroke="#333" strokeWidth={2} />
      {/* bottom wire */}
      <line x1={startX} y1={RAIL_Y_BOT} x2={endX} y2={RAIL_Y_BOT} stroke="#333" strokeWidth={2} />
      {/* left close */}
      <line x1={startX} y1={RAIL_Y_TOP} x2={startX} y2={RAIL_Y_BOT} stroke="#333" strokeWidth={2} />
      {/* right close */}
      <line x1={endX} y1={RAIL_Y_TOP} x2={endX} y2={RAIL_Y_BOT} stroke="#333" strokeWidth={2} />

      {components.map((c: Component, i) => {
        const x = xs[i];
        if (c === 'battery') return <Battery key={i} x={x} closed={isClosed} />;
        if (c === 'bulb')    return <Bulb    key={i} x={x} closed={isClosed} />;
        if (c === 'switch')  return <Switch  key={i} x={x} closed={isClosed} />;
        if (c === 'wire')    return <Wire    key={i} x={x} />;
        return null;
      })}
    </svg>
  );
}
