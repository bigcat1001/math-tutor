import type { Unit } from '../../lib/types';
import { conceptQuadIntro } from './concept-1';
import { conceptQuadDirectSqrt } from './concept-2';
import { conceptQuadCompleteSquare } from './concept-3';
import { conceptQuadFormula } from './concept-4';
import { conceptQuadRootsRelationsApply } from './concept-5';

export const unitG8aQuadratic: Unit = {
  id: 'unit-g8a-quadratic',
  title: '一元二次方程(八上)',
  intro: '6上 一元一次方程升级 — 含 x² 的方程。4 种解法(开方/配方/公式/分解)+ 韦达定理 + 应用题。中考核心考点。',
  concepts: [conceptQuadIntro, conceptQuadDirectSqrt, conceptQuadCompleteSquare, conceptQuadFormula, conceptQuadRootsRelationsApply],
};
