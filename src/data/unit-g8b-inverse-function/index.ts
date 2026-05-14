import type { Unit } from '../../lib/types';
import { conceptInverseFnIntro } from './concept-1';
import { conceptInverseFnGraph } from './concept-2';
import { conceptInverseFnApplications } from './concept-3';

export const unitG8bInverseFunction: Unit = {
  id: 'unit-g8b-inverse-function',
  title: '反比例函数(八下)',
  intro: '一次函数(直线)的"姐妹" — 反比例(双曲线)。两个量乘积固定时的标准模型。',
  concepts: [conceptInverseFnIntro, conceptInverseFnGraph, conceptInverseFnApplications],
};
