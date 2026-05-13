import type { Unit } from '../../lib/types';
import { conceptDeeperNumberLine } from './concept-1-deeper-number-line';
import { conceptDistanceOnAxis } from './concept-2-distance-on-axis';
import { conceptAddSubNegatives } from './concept-3-add-sub-with-negatives';
import { conceptNegativeApplications } from './concept-4-real-world-applications';

export const unitG5bNegatives2: Unit = {
  id: 'g5b-negatives2',
  title: '正数和负数(进阶)',
  intro: '5上 学过正负数,5下 在数轴上挖得更深 — 距离(到 0 多远)、加减情境、更复杂的应用。',
  concepts: [
    conceptDeeperNumberLine,
    conceptDistanceOnAxis,
    conceptAddSubNegatives,
    conceptNegativeApplications,
  ],
};
