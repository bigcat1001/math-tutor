import type { Unit } from '../../../lib/types';
import { conceptPhyTemperature } from './concept-1';
import { conceptPhyMeltingFreezing } from './concept-2';
import { conceptPhyVaporLiquid } from './concept-3';
import { conceptPhySublimationCycle } from './concept-4';

export const unitPhy8aStates: Unit = {
  id: 'unit-phy8a-states',
  title: '物态变化(八上)',
  intro: '温度 + 物态六变化(熔化/凝固/汽化/液化/升华/凝华)。重点 — 晶体熔化、沸腾的温度平台 + 谁吸热谁放热。',
  concepts: [conceptPhyTemperature, conceptPhyMeltingFreezing, conceptPhyVaporLiquid, conceptPhySublimationCycle],
};
