import type { Course } from '../lib/types';
import { unitNegatives } from './unit-negatives';

export const course: Course = {
  id: 'huijiao-grade5-term1',
  title: '数学提前学 · 沪教版五年级上',
  units: [unitNegatives],
};

// 试水阶段只做一个单元，所以下面这俩取数组第一个就行
export const pilotUnit = course.units[0];
export const conceptsInPilot = pilotUnit.concepts;
