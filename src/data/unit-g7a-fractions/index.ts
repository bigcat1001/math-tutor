import type { Unit } from '../../lib/types';
import { conceptFractionIntro } from './concept-1';
import { conceptFractionOperations } from './concept-2';
import { conceptFractionEquation } from './concept-3';
import { conceptFractionApplications } from './concept-4';

export const unitG7aFractions: Unit = {
  id: 'unit-g7a-fractions',
  title: '分式(七上)',
  intro: '小学分数 → 字母分母的分式。会处理分式的运算(约分通分)、解分式方程(必验根!),会用分式表达工程/行程问题。',
  concepts: [conceptFractionIntro, conceptFractionOperations, conceptFractionEquation, conceptFractionApplications],
};
