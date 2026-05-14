import type { Unit } from '../../../lib/types';
import { conceptPhyBuoyancyIntro } from './concept-1';
import { conceptPhyBuoyancyArchimedes } from './concept-2';
import { conceptPhyBuoyancyFloating } from './concept-3';
import { conceptPhyBuoyancyApplication } from './concept-4';

export const unitPhy8bBuoyancy: Unit = {
  id: 'unit-phy8b-buoyancy',
  title: '浮力(八下)',
  intro: '一切液体和气体对浸在其中的物体都有"向上托"的力 — 浮力。从洗澡水溢出来的体积,到铁船能浮起来的秘密,这一单元揭开浮力的全部规律。',
  concepts: [
    conceptPhyBuoyancyIntro,
    conceptPhyBuoyancyArchimedes,
    conceptPhyBuoyancyFloating,
    conceptPhyBuoyancyApplication,
  ],
};
