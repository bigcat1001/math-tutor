import type { Unit } from '../../../lib/types';
import { conceptPhyMechanicalEnergy } from './concept-1';
import { conceptPhyEnergyConservation } from './concept-2';
import { conceptPhyEnergyLoss } from './concept-3';
import { conceptPhyEnergyComprehensive } from './concept-4';

export const unitPhy9bEnergy: Unit = {
  id: 'unit-phy9b-energy',
  title: '能量综合(九下)',
  intro: '从过山车 + 蹦极开始 — 动能 + 势能(机械能)+ 能量守恒(宇宙最基本规律)+ 能量损失(没有 100% 效率)+ 综合应用。物理学最深的概念之一,用一个"守恒"贯穿所有现象。',
  concepts: [
    conceptPhyMechanicalEnergy,
    conceptPhyEnergyConservation,
    conceptPhyEnergyLoss,
    conceptPhyEnergyComprehensive,
  ],
};
