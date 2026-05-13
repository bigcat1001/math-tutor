import type { Unit } from '../../lib/types';
import { conceptCylinderIntro } from './concept-1';
import { conceptCylinderSurfaceVolume } from './concept-2';
import { conceptConeIntro } from './concept-3';
import { conceptConeVolume } from './concept-4';

export const unitG6bCylCone: Unit = {
  id: 'unit-g6b-cyl-cone',
  title: '圆柱和圆锥(六下)',
  intro:
    '从平面圆 → 立体圆柱、圆锥。表面积、体积公式都建立在 C2(圆周长 πd)和 C4(圆面积 πr²)上。' +
    '等底等高的圆锥是圆柱的 1/3 — 这是这一单元最有趣的结论。',
  concepts: [conceptCylinderIntro, conceptCylinderSurfaceVolume, conceptConeIntro, conceptConeVolume],
};
