import type { Unit } from '../../lib/types';
import { conceptCircleInscribedAngle } from './concept-1';
import { conceptCircleArcChord } from './concept-2';
import { conceptCircleTangent } from './concept-3';
import { conceptCircleCirclePosition } from './concept-4';
import { conceptCircleRegularPolygon } from './concept-5';

export const unitG9bCircle: Unit = {
  id: 'unit-g9b-circle',
  title: '圆(九下)',
  intro: '初中几何"集大成" — 圆周角定理(同弧圆周角 = 圆心角/2)+ 切线性质 + 两圆位置 + 正多边形。中考压轴几何题的舞台。',
  concepts: [conceptCircleInscribedAngle, conceptCircleArcChord, conceptCircleTangent, conceptCircleCirclePosition, conceptCircleRegularPolygon],
};
