import type { Unit } from '../../../lib/types';
import { conceptPhyForceIntro } from './concept-1';
import { conceptPhyGravityElastic } from './concept-2';
import { conceptPhyFriction } from './concept-3';
import { conceptPhyForceBalance } from './concept-4';

export const unitPhy8bForce: Unit = {
  id: 'unit-phy8b-force',
  title: '力(八下)',
  intro: '物理学的"动作":力 — 一个物体对另一个物体的作用。本单元学力的三要素、重力、弹力、摩擦力、二力平衡 + 牛顿第一定律。',
  concepts: [conceptPhyForceIntro, conceptPhyGravityElastic, conceptPhyFriction, conceptPhyForceBalance],
};
