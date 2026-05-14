import type { Unit } from '../../lib/types';
import { conceptStatFinalMeanMedianMode } from './concept-1';
import { conceptStatFinalVariance } from './concept-2';
import { conceptStatFinalFrequencyAnalysis } from './concept-3';

export const unitG9bStatFinal: Unit = {
  id: 'unit-g9b-stat-final',
  title: '统计初步(九下)',
  intro: '六下统计图的深化 — 集中量(平均/中位/众数)+ 离散量(方差)+ 频数分布。中考统计大题的核心。',
  concepts: [conceptStatFinalMeanMedianMode, conceptStatFinalVariance, conceptStatFinalFrequencyAnalysis],
};
