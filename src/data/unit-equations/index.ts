import type { Unit } from '../../lib/types';
import { conceptEquationProperties } from './concept-1-equation-properties';
import { conceptSubtract } from './concept-2-subtract';
import { conceptDivide } from './concept-3-divide';
import { conceptTwoStep } from './concept-4-two-step';
import { conceptWordProblems } from './concept-5-word-problems';

export const unitEquations: Unit = {
  id: 'equations',
  title: '简易方程(二)',
  intro: '小学数学到这里冒出一个特别的字母 — x。它代表"还不知道是多少的那个数"。我们要学会把生活里的问题翻译成"含有 x 的等式"(方程),再用一个很优雅的工具(等式的性质)把 x 还原出来。这是进入初中代数的最重要一站。',
  concepts: [conceptEquationProperties, conceptSubtract, conceptDivide, conceptTwoStep, conceptWordProblems],
};
