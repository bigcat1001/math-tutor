import type { Course, Subject, SubjectId } from '../lib/types';
import { physicsCourse } from './physics';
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
import { unitG6bRatio } from './unit-g6b-ratio';
import { unitG6bCircle } from './unit-g6b-circle';
import { unitG6bStat } from './unit-g6b-stat';
import { unitG6bCylCone } from './unit-g6b-cyl-cone';
import { unitG6b2eqSystem } from './unit-g6b-2eq-system';
import { unitG7aPolyAddSub } from './unit-g7a-poly-addsub';
import { unitG7aPolyMultDiv } from './unit-g7a-poly-multdiv';
import { unitG7aFactoring } from './unit-g7a-factoring';
import { unitG7aFractions } from './unit-g7a-fractions';
import { unitG7aTransform } from './unit-g7a-transform';
import { unitG7bInequalities } from './unit-g7b-inequalities';
import { unitG7bParallel } from './unit-g7b-parallel';
import { unitG7bTriangles } from './unit-g7b-triangles';
import { unitG7bIsoceles } from './unit-g7b-isoceles';
import { unitG8aRealNumbers } from './unit-g8a-real-numbers';
import { unitG8aRadicals } from './unit-g8a-radicals';
import { unitG8aQuadratic } from './unit-g8a-quadratic';
import { unitG8aRightTriangle } from './unit-g8a-right-triangle';
import { unitG8bQuadrilaterals } from './unit-g8b-quadrilaterals';
import { unitG8bCoordinatePlane } from './unit-g8b-coordinate-plane';
import { unitG8bLinearFunction } from './unit-g8b-linear-function';
import { unitG8bInverseFunction } from './unit-g8b-inverse-function';
import { unitG9aSimilarTriangles } from './unit-g9a-similar-triangles';
import { unitG9aTrig } from './unit-g9a-trig';
import { unitG9aQuadraticFn } from './unit-g9a-quadratic-fn';
import { unitG9bCircle } from './unit-g9b-circle';
import { unitG9bStatFinal } from './unit-g9b-stat-final';
import { withHistoryComics } from './historyComics';

export const course: Course = {
  id: 'huijiao-grade5-term1',
  title: '数学提前学 · 沪教版五年级上',
  units: withHistoryComics([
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
    unitG6bRatio,
    unitG6bCircle,
    unitG6bStat,
    unitG6bCylCone,
    unitG6b2eqSystem,
    unitG7aPolyAddSub,
    unitG7aPolyMultDiv,
    unitG7aFactoring,
    unitG7aFractions,
    unitG7aTransform,
    unitG7bInequalities,
    unitG7bParallel,
    unitG7bTriangles,
    unitG7bIsoceles,
    unitG8aRealNumbers,
    unitG8aRadicals,
    unitG8aQuadratic,
    unitG8aRightTriangle,
    unitG8bQuadrilaterals,
    unitG8bCoordinatePlane,
    unitG8bLinearFunction,
    unitG8bInverseFunction,
    unitG9aSimilarTriangles,
    unitG9aTrig,
    unitG9aQuadraticFn,
    unitG9bCircle,
    unitG9bStatFinal,
  ]),
};

export const pilotUnit = course.units[0];
export const conceptsInPilot = pilotUnit.concepts;

// 多科目支持 — course 是数学的别名,physicsCourse 是物理
export const mathCourse: Course = course;

export const subjects: Subject[] = [
  { id: 'math', title: '数学', emoji: '📚', course: mathCourse },
  { id: 'phy', title: '物理', emoji: '⚡', course: physicsCourse },
];

export function subjectById(id: SubjectId): Subject {
  return subjects.find((s) => s.id === id) ?? subjects[0];
}
