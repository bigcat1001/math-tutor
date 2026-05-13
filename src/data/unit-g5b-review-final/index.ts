import type { Unit } from '../../lib/types';
import { conceptNumbersOperations } from './concept-1-numbers-operations';
import { conceptShapesAndData } from './concept-2-shapes-and-data';

export const unitG5bReviewFinal: Unit = {
  id: 'g5b-review-final',
  title: '总复习(五下)',
  intro: '小升初冲刺 — 数与运算、方程代数、图形几何、统计概率四大块梳理一遍。',
  concepts: [conceptNumbersOperations, conceptShapesAndData],
};
