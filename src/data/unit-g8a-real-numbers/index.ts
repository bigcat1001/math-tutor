import type { Unit } from '../../lib/types';
import { conceptRealSquareRoot } from './concept-1';
import { conceptRealCubeRoot } from './concept-2';
import { conceptRealIrrational } from './concept-3';
import { conceptRealNumbersLine } from './concept-4';

export const unitG8aRealNumbers: Unit = {
  id: 'unit-g8a-real-numbers',
  title: '实数(八上)',
  intro: '6上 学的有理数 + 现在的无理数 = 实数。数系大圆满。π、√2、√3 这些"特殊数"正式登场。',
  concepts: [conceptRealSquareRoot, conceptRealCubeRoot, conceptRealIrrational, conceptRealNumbersLine],
};
