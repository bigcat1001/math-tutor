import type { Course } from '../lib/types';
import { unitNegatives } from './unit-negatives';
import { unitGeometry } from './unit-geometry';

export const course: Course = {
  id: 'huijiao-grade5-term1',
  title: '数学提前学 · 沪教版五年级上',
  units: [unitNegatives, unitGeometry],
};

// 兼容旧引用:第一个单元仍叫 pilotUnit(以后可以慢慢淘汰这个名字)
export const pilotUnit = course.units[0];
export const conceptsInPilot = pilotUnit.concepts;
