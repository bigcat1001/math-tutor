import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'moleculeMini' }>, 'type'>;

type State = Props['state'];

const W = 200, H = 120;

// Generate molecule positions for each state
function solidPositions(): [number, number][] {
  const pts: [number, number][] = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      pts.push([28 + col * 26, 22 + row * 22]);
    }
  }
  return pts;
}

function liquidPositions(): [number, number][] {
  return [
    [22,18],[50,24],[82,16],[114,22],[146,18],[174,24],
    [30,44],[62,50],[90,42],[118,48],[152,44],[178,50],
    [18,70],[46,76],[80,68],[112,74],[142,68],[172,76],
    [28,98],[58,92],[88,98],[120,92],[150,98],[180,92],
  ];
}

function gasPositions(): [number, number][] {
  // sparse, pseudo-random but deterministic
  return [
    [20,20],[80,15],[150,25],[30,60],[100,50],[170,45],
    [55,90],[130,85],[185,100],[10,105],[165,75],[90,110],
  ];
}

const STATE_POSITIONS: Record<State, () => [number, number][]> = {
  solid: solidPositions,
  liquid: liquidPositions,
  gas: gasPositions,
};

const STATE_EMOJI: Record<State, string> = {
  solid: '❄️',
  liquid: '💧',
  gas: '☁️',
};

const STATE_COLOR: Record<State, string> = {
  solid: '#42a5f5',
  liquid: '#26c6da',
  gas: '#ab47bc',
};

const STATE_LABEL: Record<State, string> = {
  solid: '固态',
  liquid: '液态',
  gas: '气态',
};

export function MoleculeMini({ state }: Props) {
  const positions = STATE_POSITIONS[state]();
  const color = STATE_COLOR[state];
  const r = state === 'solid' ? 5 : state === 'liquid' ? 5 : 6;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      data-testid="figure-moleculeMini"
      aria-label={`分子运动示意: ${STATE_LABEL[state]}`}
      style={{ display: 'block', margin: '8px auto' }}
    >
      {/* background */}
      <rect x={0} y={0} width={W} height={H} rx={8} fill="#f8f9fa" stroke="#dee2e6" strokeWidth={1} />

      {/* molecules */}
      <g data-testid={`molecules-${state}`}>
        {positions.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={0.8} />
        ))}
      </g>

      {/* emoji label bottom-right */}
      <text x={W - 8} y={H - 6} textAnchor="end" fontSize={18}>
        {STATE_EMOJI[state]}
      </text>
      <text x={W - 30} y={H - 6} textAnchor="end" fontSize={10} fill="#546e7a">
        {STATE_LABEL[state]}
      </text>
    </svg>
  );
}
