import type { Unit } from '../../lib/types';
import { conceptRatioMeaning } from './concept-1';
import { conceptRatioProportion } from './concept-2';
import { conceptPercentMeaning } from './concept-3';
import { conceptPercentApplications } from './concept-4';

export const unitG6bRatio: Unit = {
  id: 'unit-g6b-ratio',
  title: '比和比例 / 百分数(六下)',
  intro:
    '从分数升级 — **比**是分数的另一种写法,**比例**是相等的两个比,**百分数**是统一对比的尺子。' +
    '上海日常的"打几折""增长率""比例尺"都在这章。',
  concepts: [
    conceptRatioMeaning,
    conceptRatioProportion,
    conceptPercentMeaning,
    conceptPercentApplications,
  ],
};
