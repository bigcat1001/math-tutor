import type { Unit } from '../../lib/types';
import { conceptMixedDecimals } from './concept-1-mixed-decimals';
import { conceptFactorsMultiples } from './concept-2-factors-multiples';
import { conceptAreaEstimation } from './concept-3-area-estimation';
import { conceptNaturalNumbers } from './concept-4-natural-numbers';

export const unitG5bReview: Unit = {
  id: 'g5b-review',
  title: '复习与提高(五下)',
  intro: '五年级下学期开学先把上学期最容易掉的几个点温习一下:小数四则混合运算、用方程解的应用题、面积估测,以及新内容因数与倍数。',
  concepts: [conceptMixedDecimals, conceptFactorsMultiples, conceptAreaEstimation, conceptNaturalNumbers],
};
