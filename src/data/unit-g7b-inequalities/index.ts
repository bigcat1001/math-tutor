import type { Unit } from '../../lib/types';
import { conceptIneqIntro } from './concept-1';
import { conceptIneqProperties } from './concept-2';
import { conceptIneqSolve } from './concept-3';
import { conceptIneqSystem } from './concept-4';

export const unitG7bInequalities: Unit = {
  id: 'unit-g7b-inequalities',
  title: '一元一次不等式(七下)',
  intro: '6上 方程的"双胞胎" — 不等式。性质几乎一样,但有一个独有的坑:**两边乘除负数,不等号方向反过来!**',
  concepts: [conceptIneqIntro, conceptIneqProperties, conceptIneqSolve, conceptIneqSystem],
};
