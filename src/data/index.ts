import type { Course } from '../lib/types';
import { unitNegatives } from './unit-negatives';
import { unitGeometry } from './unit-geometry';
import { unitEquations } from './unit-equations';
import { unitDecimals } from './unit-decimals';
import { unitProbability } from './unit-probability';
import { unitG5bReview } from './unit-g5b-review';
import { unitG5bNegatives2 } from './unit-g5b-negatives2';
import { unitG5bEquationApps } from './unit-g5b-equation-apps';
import { unitG5bVolume } from './unit-g5b-volume';
import { unitG5bProblems } from './unit-g5b-problems';
import { unitG5bReviewFinal } from './unit-g5b-review-final';
import { unitG6aRationals } from './unit-g6a-rationals';
import { unitG6aAlgebraExprs } from './unit-g6a-algebra-exprs';
import { unitG6aLinearEquations } from './unit-g6a-linear-equations';
import { unitG6aSegmentsAngles } from './unit-g6a-segments-angles';

export const course: Course = {
  id: 'huijiao-grade5-term1',
  title: '数学提前学 · 沪教版五年级上',
  units: [
    unitNegatives,
    unitGeometry,
    unitEquations,
    unitDecimals,
    unitProbability,
    unitG5bReview,
    unitG5bNegatives2,
    unitG5bEquationApps,
    unitG5bVolume,
    unitG5bProblems,
    unitG5bReviewFinal,
    unitG6aRationals,
    unitG6aAlgebraExprs,
    unitG6aLinearEquations,
    unitG6aSegmentsAngles,
  ],
};

export const pilotUnit = course.units[0];
export const conceptsInPilot = pilotUnit.concepts;
