import type { Unit } from '../../lib/types';
import { conceptSystemConcept } from './concept-1';
import { conceptSystemSubstitution } from './concept-2';
import { conceptSystemElimination } from './concept-3';
import { conceptSystemApplications } from './concept-4';

export const unitG6b2eqSystem: Unit = {
  id: 'unit-g6b-2eq-system',
  title: '二元一次方程组(六下)',
  intro:
    '6上 一元方程的升级 — 两个未知数 + 两个方程联立。代入消元 / 加减消元两把刀,应用题进入"鸡兔同笼"经典题型。',
  concepts: [conceptSystemConcept, conceptSystemSubstitution, conceptSystemElimination, conceptSystemApplications],
};
