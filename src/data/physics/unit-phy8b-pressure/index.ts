import type { Unit } from '../../../lib/types';
import { conceptPhyPressureSolid } from './concept-1';
import { conceptPhyPressureLiquid } from './concept-2';
import { conceptPhyPressureAtmospheric } from './concept-3';
import { conceptPhyPressureApplication } from './concept-4';

export const unitPhy8bPressure: Unit = {
  id: 'unit-phy8b-pressure',
  title: '压强(八下)',
  intro: '压力的"集中程度":压强 — 单位面积上的力。本单元学固体压强 P = F/S、液体压强 P = ρgh、大气压强、流体压强 + 帕斯卡原理。',
  concepts: [conceptPhyPressureSolid, conceptPhyPressureLiquid, conceptPhyPressureAtmospheric, conceptPhyPressureApplication],
};
