import type { Unit } from '../../lib/types';
import { conceptTrigSine } from './concept-1';
import { conceptTrigCosTan } from './concept-2';
import { conceptTrigSpecialAngles } from './concept-3';
import { conceptTrigSolving } from './concept-4';

export const unitG9aTrig: Unit = {
  id: 'unit-g9a-trig',
  title: '锐角三角比(九上)',
  intro: '直角三角形 + 角度 → 比值的映射。三大比(sin/cos/tan)+ 特殊角度(30/45/60)+ 解直角三角形应用。',
  concepts: [conceptTrigSine, conceptTrigCosTan, conceptTrigSpecialAngles, conceptTrigSolving],
};
