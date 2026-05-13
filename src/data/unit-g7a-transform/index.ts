import type { Unit } from '../../lib/types';
import { conceptTransformTranslation } from './concept-1';
import { conceptTransformRotation } from './concept-2';
import { conceptTransformAxisSymmetry } from './concept-3';
import { conceptTransformCenterSymmetry } from './concept-4';

export const unitG7aTransform: Unit = {
  id: 'unit-g7a-transform',
  title: '图形的运动(七上)',
  intro: '从代数转到几何 — 平移、旋转、轴对称、中心对称。这四种"运动"是初中几何变换的基石。',
  concepts: [conceptTransformTranslation, conceptTransformRotation, conceptTransformAxisSymmetry, conceptTransformCenterSymmetry],
};
