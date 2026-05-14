import type { Unit } from '../../../lib/types';
import { conceptPhyLengthTime } from './concept-1';
import { conceptPhyMechanicalMotion } from './concept-2';
import { conceptPhySpeed } from './concept-3';
import { conceptPhyUniformVariable } from './concept-4';

export const unitPhy8aMotion: Unit = {
  id: 'unit-phy8a-motion',
  title: '运动的世界(八上)',
  intro: '物理第一课 — 测量(长度、时间)+ 运动 + 速度。从地铁车窗外的树开始,认识物理世界。',
  concepts: [conceptPhyLengthTime, conceptPhyMechanicalMotion, conceptPhySpeed, conceptPhyUniformVariable],
};
