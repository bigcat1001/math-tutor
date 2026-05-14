import type { Unit } from '../../../lib/types';
import { conceptPhyMolecules } from './concept-1';
import { conceptPhyInternalEnergy } from './concept-2';
import { conceptPhyHeatTransfer } from './concept-3';
import { conceptPhyThermalApplications } from './concept-4';

export const unitPhy9aThermal: Unit = {
  id: 'unit-phy9a-thermal',
  title: '内能(九上)',
  intro: '从看不见的分子说起 — 分子动理论 + 内能 + 热量 + 比热容 + 3 种热传递。把"热"从感觉变成可计算的物理量。',
  concepts: [conceptPhyMolecules, conceptPhyInternalEnergy, conceptPhyHeatTransfer, conceptPhyThermalApplications],
};
