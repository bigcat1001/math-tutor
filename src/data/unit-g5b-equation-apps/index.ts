import type { Unit } from '../../lib/types';
import { conceptMeetingProblems } from './concept-1-meeting-problems';
import { conceptChasingProblems } from './concept-2-chasing-problems';
import { conceptWorkProblems } from './concept-3-work-problems';
import { conceptGeometryEquations } from './concept-4-geometry-equations';

export const unitG5bEquationApps: Unit = {
  id: 'g5b-equation-apps',
  title: '简易方程(二)— 列方程应用',
  intro: '方程的真本事在"用" — 行程、工程、几何这些应用题,用方程列起来比直接算清晰得多。',
  concepts: [conceptMeetingProblems, conceptChasingProblems, conceptWorkProblems, conceptGeometryEquations],
};
