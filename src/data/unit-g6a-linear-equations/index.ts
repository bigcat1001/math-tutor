import type { Unit } from '../../lib/types';
import { conceptEqConcept } from './concept-1';
import { conceptEqSolve } from './concept-2';
import { conceptEqApplications } from './concept-3';
import { conceptEqComprehensive } from './concept-4';

export const unitG6aLinearEquations: Unit = {
  id: 'unit-g6a-linear-equations',
  title: '一元一次方程(六上)',
  intro: '小学的简易方程升级 — 含括号、含分数、用规范的五步法解应用题。这是从算术到代数最关键的过渡。',
  concepts: [
    conceptEqConcept,
    conceptEqSolve,
    conceptEqApplications,
    conceptEqComprehensive,
  ],
};
