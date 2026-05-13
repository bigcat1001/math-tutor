import type { Course } from '../lib/types';
import { unitNegatives } from './unit-negatives';
import { unitGeometry } from './unit-geometry';
import { unitEquations } from './unit-equations';
import { unitDecimals } from './unit-decimals';
import { unitProbability } from './unit-probability';

export const course: Course = {
  id: 'huijiao-grade5-term1',
  title: '数学提前学 · 沪教版五年级上',
  units: [unitNegatives, unitGeometry, unitEquations, unitDecimals, unitProbability],
};

export const pilotUnit = course.units[0];
export const conceptsInPilot = pilotUnit.concepts;
