import type { Unit } from '../../lib/types';
import { conceptIsoProperties } from './concept-1';
import { conceptIsoJudgment } from './concept-2';
import { conceptIsoEquilateral } from './concept-3';
import { conceptIsoPerpendicularBisector } from './concept-4';

export const unitG7bIsoceles: Unit = {
  id: 'unit-g7b-isoceles',
  title: '等腰三角形(七下)',
  intro: '从一般三角形到"对称"的特殊三角形 — 等腰、等边。性质和判定双向使用,加上"中垂线"作为新工具,九上外接圆铺垫。',
  concepts: [conceptIsoProperties, conceptIsoJudgment, conceptIsoEquilateral, conceptIsoPerpendicularBisector],
};
