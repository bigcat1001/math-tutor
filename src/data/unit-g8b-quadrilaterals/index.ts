import type { Unit } from '../../lib/types';
import { conceptParallelogramProperties } from './concept-1';
import { conceptParallelogramJudgment } from './concept-2';
import { conceptSpecialQuadrilaterals } from './concept-3';
import { conceptTrapezoidMidsegment } from './concept-4';

export const unitG8bQuadrilaterals: Unit = {
  id: 'unit-g8b-quadrilaterals',
  title: '四边形(八下)',
  intro: '从平行四边形性质 / 判定,到特殊四边形(矩形/菱形/正方形),再到梯形 + 三角形中位线。初二几何重头戏。',
  concepts: [conceptParallelogramProperties, conceptParallelogramJudgment, conceptSpecialQuadrilaterals, conceptTrapezoidMidsegment],
};
