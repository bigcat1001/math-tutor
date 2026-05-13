import type { Unit } from '../../lib/types';
import { conceptCuboidIntro } from './concept-1-cuboid-intro';
import { conceptSurfaceArea } from './concept-2-surface-area';
import { conceptVolume } from './concept-3-volume';
import { conceptVolumeUnits } from './concept-4-volume-units';
import { conceptCompositeVolume } from './concept-5-composite-volume';

export const unitG5bVolume: Unit = {
  id: 'g5b-volume',
  title: '几何小实践 — 体积、表面积、容积',
  intro: '生活里到处是"立体" — 鞋盒、水箱、电梯。这一单元从长方体认识出发,学会算它"占了多大地方"(体积)、"包了多少面"(表面积)、"能装多少水"(容积)。',
  concepts: [conceptCuboidIntro, conceptSurfaceArea, conceptVolume, conceptVolumeUnits, conceptCompositeVolume],
};
