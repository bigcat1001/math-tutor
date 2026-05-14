import type { Unit } from '../../../lib/types';
import { conceptPhyLeverIntro } from './concept-1';
import { conceptPhyLeverTypes } from './concept-2';
import { conceptPhyPulley } from './concept-3';
import { conceptPhyWorkPower } from './concept-4';

export const unitPhy8bSimpleMachines: Unit = {
  id: 'unit-phy8b-simple-machines',
  title: '简单机械(八下)',
  intro: '杠杆、滑轮 — 这些古老工具藏着深刻的物理定律:**没有任何机械能省功**,只能在"力"和"距离"之间互换。学会简单机械,理解功 + 功率 + 机械效率的关系。',
  concepts: [
    conceptPhyLeverIntro,
    conceptPhyLeverTypes,
    conceptPhyPulley,
    conceptPhyWorkPower,
  ],
};
