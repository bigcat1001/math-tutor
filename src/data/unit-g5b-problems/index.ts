import type { Unit } from '../../lib/types';
import { conceptJourneyDeep } from './concept-1-journey-deep';
import { conceptSurfaceVolumeChange } from './concept-2-surface-volume-change';
import { conceptVolumeWeight } from './concept-3-volume-weight';
import { conceptCountingPossibilities } from './concept-4-counting-possibilities';

export const unitG5bProblems: Unit = {
  id: 'g5b-problems',
  title: '问题解决',
  intro: '前面学的所有工具(数、方程、几何、可能性)汇总起来,解决一些"看上去复杂、其实分解一下就能做"的综合题。',
  concepts: [conceptJourneyDeep, conceptSurfaceVolumeChange, conceptVolumeWeight, conceptCountingPossibilities],
};
