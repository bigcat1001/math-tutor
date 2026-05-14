import type { Unit } from '../../lib/types';
import { conceptLinearFunctionIntro } from './concept-1';
import { conceptLinearFunctionGraph } from './concept-2';
import { conceptLinearFunctionApplications } from './concept-3';
import { conceptLinearFunctionEquation } from './concept-4';

export const unitG8bLinearFunction: Unit = {
  id: 'unit-g8b-linear-function',
  title: '一次函数(八下)',
  intro: '初中第一个函数 — y = kx + b。从这里开始的"函数思维"是整个高中数学的基础。',
  concepts: [conceptLinearFunctionIntro, conceptLinearFunctionGraph, conceptLinearFunctionApplications, conceptLinearFunctionEquation],
};
