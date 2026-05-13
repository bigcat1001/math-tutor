import type { Unit } from '../../lib/types';
import { conceptTriIntro } from './concept-1';
import { conceptTriAngleSum } from './concept-2';
import { conceptTriCongruence } from './concept-3';
import { conceptTriCongruenceApply } from './concept-4';

export const unitG7bTriangles: Unit = {
  id: 'unit-g7b-triangles',
  title: '三角形(七下)',
  intro: '初中几何的"主角"。从基本认识到内角和(180°)→ 全等判定(SSS/SAS/ASA/AAS) → 全等应用。SSA 是经典陷阱,要记牢。',
  concepts: [conceptTriIntro, conceptTriAngleSum, conceptTriCongruence, conceptTriCongruenceApply],
};
