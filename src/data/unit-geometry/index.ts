import type { Unit } from '../../lib/types';
import { conceptParallelogram } from './concept-1-parallelogram';
import { conceptTriangle } from './concept-2-triangle';
import { conceptTrapezoid } from './concept-3-trapezoid';
import { conceptAreaUnits } from './concept-4-area-units';
import { conceptAreaApply } from './concept-5-apply';

export const unitGeometry: Unit = {
  id: 'geometry',
  title: '几何小实践(面积)',
  intro: '生活里到处是各种形状 — 地砖、菜地、田字格本、上海弄堂、操场。这一单元学怎么算它们的"面积"(填里面 vs 走一圈),还要看懂"为什么"面积公式是那样,而不是死记硬背。最后还把跟单位有关的大坑(1 m² ≠ 100 cm²)讲清楚。',
  concepts: [
    conceptParallelogram,
    conceptTriangle,
    conceptTrapezoid,
    conceptAreaUnits,
    conceptAreaApply,
  ],
};
