import type { Unit } from '../../lib/types';
import { conceptSameBaseMult } from './concept-1';
import { conceptPowerOfPower } from './concept-2';
import { conceptMonoTimesPoly } from './concept-3';
import { conceptPolyTimesPoly } from './concept-4';
import { conceptMultFormulas } from './concept-5';

export const unitG7aPolyMultDiv: Unit = {
  id: 'unit-g7a-poly-multdiv',
  title: '整式乘除(七上)',
  intro: '幂的运算法则 → 单×多 → 多×多 → 乘法公式。中考代数基础,**必背三大乘法公式**。',
  concepts: [conceptSameBaseMult, conceptPowerOfPower, conceptMonoTimesPoly, conceptPolyTimesPoly, conceptMultFormulas],
};
