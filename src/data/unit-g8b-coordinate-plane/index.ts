import type { Unit } from '../../lib/types';
import { conceptCoordBasics } from './concept-1';
import { conceptCoordDistanceMidpoint } from './concept-2';
import { conceptCoordTransformations } from './concept-3';

export const unitG8bCoordinatePlane: Unit = {
  id: 'unit-g8b-coordinate-plane',
  title: '平面直角坐标系(八下)',
  intro: '用 (x, y) 两数确定平面上一个点。8下解析几何 + 函数都从这里开始。',
  concepts: [conceptCoordBasics, conceptCoordDistanceMidpoint, conceptCoordTransformations],
};
