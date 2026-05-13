import type { Unit } from '../../lib/types';
import { conceptPolyIntro } from './concept-1';
import { conceptPolyMonoPoly } from './concept-2';
import { conceptPolyLikeTermsDeeper } from './concept-3';
import { conceptPolyAddSub } from './concept-4';

export const unitG7aPolyAddSub: Unit = {
  id: 'unit-g7a-poly-addsub',
  title: '整式加减(七上)',
  intro: '六上代数式入门后,正式系统化:整式(单项式+多项式)、同类项(深化)、整式加减(去括号+合并)。代数运算的入门。',
  concepts: [conceptPolyIntro, conceptPolyMonoPoly, conceptPolyLikeTermsDeeper, conceptPolyAddSub],
};
