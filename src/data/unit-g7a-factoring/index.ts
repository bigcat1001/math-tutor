import type { Unit } from '../../lib/types';
import { conceptFactoringCommon } from './concept-1';
import { conceptFactoringFormulas } from './concept-2';
import { conceptFactoringCombined } from './concept-3';

export const unitG7aFactoring: Unit = {
  id: 'unit-g7a-factoring',
  title: '因式分解(七上)',
  intro: '把多项式化成乘积形式 — 整式乘法的反向操作。提公因式 + 公式法两把钥匙,中考必考。',
  concepts: [conceptFactoringCommon, conceptFactoringFormulas, conceptFactoringCombined],
};
