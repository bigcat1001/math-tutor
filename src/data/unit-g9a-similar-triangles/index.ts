import type { Unit } from '../../lib/types';
import { conceptSimilarIntro } from './concept-1';
import { conceptSimilarJudgment } from './concept-2';
import { conceptSimilarProperties } from './concept-3';
import { conceptSimilarParallelSegments } from './concept-4';

export const unitG9aSimilarTriangles: Unit = {
  id: 'unit-g9a-similar-triangles',
  title: '相似三角形(九上)',
  intro: '全等的"宽松版" — 形状相同,大小可以不一样。中考几何核心工具,SSS/SAS/AA 三大判定 + 面积比 = 相似比²。',
  concepts: [conceptSimilarIntro, conceptSimilarJudgment, conceptSimilarProperties, conceptSimilarParallelSegments],
};
