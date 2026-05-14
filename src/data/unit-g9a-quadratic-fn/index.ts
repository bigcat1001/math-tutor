import type { Unit } from '../../lib/types';
import { conceptQuadFnIntro } from './concept-1';
import { conceptQuadFnGraph } from './concept-2';
import { conceptQuadFnCompletingSquare } from './concept-3';
import { conceptQuadFnEquation } from './concept-4';
import { conceptQuadFnMaxMin } from './concept-5';

export const unitG9aQuadraticFn: Unit = {
  id: 'unit-g9a-quadratic-fn',
  title: '二次函数(九上)',
  intro: '一次函数(直线)→ 二次函数(抛物线)。中考必考"顶级压轴" — 顶点式 + 最值 + 与方程的关系。',
  concepts: [conceptQuadFnIntro, conceptQuadFnGraph, conceptQuadFnCompletingSquare, conceptQuadFnEquation, conceptQuadFnMaxMin],
};
