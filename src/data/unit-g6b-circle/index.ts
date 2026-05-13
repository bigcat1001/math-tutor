import type { Unit } from '../../lib/types';
import { conceptCircleIntro } from './concept-1';
import { conceptCirclePi } from './concept-2';
import { conceptCircleCircumference } from './concept-3';
import { conceptCircleArea } from './concept-4';
import { conceptSectorArea } from './concept-5';

export const unitG6bCircle: Unit = {
  id: 'unit-g6b-circle',
  title: '圆和扇形(六下)',
  intro:
    '从圆心和半径开始 → 圆周率 π → 周长 → 面积 → 扇形。' +
    '六下最重要的几何单元,公式都要烂熟 — π 是这一章的"灵魂数字",所有公式都绕着它。',
  concepts: [
    conceptCircleIntro,
    conceptCirclePi,
    conceptCircleCircumference,
    conceptCircleArea,
    conceptSectorArea,
  ],
};
