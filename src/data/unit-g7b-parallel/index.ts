import type { Unit } from '../../lib/types';
import { conceptParallelVertexSupp } from './concept-1';
import { conceptParallelProperties } from './concept-2';
import { conceptParallelJudgment } from './concept-3';
import { conceptParallelProofIntro } from './concept-4';

export const unitG7bParallel: Unit = {
  id: 'unit-g7b-parallel',
  title: '相交线与平行线(七下)',
  intro: '从相交线的角度关系入手 → 平行线的性质和判定 → 简单几何证明。这是初中几何"严格说理"的入口。',
  concepts: [conceptParallelVertexSupp, conceptParallelProperties, conceptParallelJudgment, conceptParallelProofIntro],
};
