import type { Unit } from '../../../lib/types';
import { conceptPhyCharge } from './concept-1';
import { conceptPhyCurrentCircuit } from './concept-2';
import { conceptPhySeriesParallel } from './concept-3';
import { conceptPhyMeters } from './concept-4';

export const unitPhy9aCircuit: Unit = {
  id: 'unit-phy9a-circuit',
  title: '电学初步(九上)',
  intro: '从冬天脱毛衣"啪啪"响开始 — 电荷 + 电流 + 电路 + 串/并联 + 电压电流的测量。打开电学之门的 4 节课。',
  concepts: [conceptPhyCharge, conceptPhyCurrentCircuit, conceptPhySeriesParallel, conceptPhyMeters],
};
