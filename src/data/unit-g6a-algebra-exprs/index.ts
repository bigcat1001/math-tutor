import type { Unit } from '../../lib/types';
import { conceptAlgebraLetters } from './concept-1';
import { conceptAlgebraEval } from './concept-2';
import { conceptAlgebraMonomials } from './concept-3';
import { conceptAlgebraLikeTerms } from './concept-4';

export const unitG6aAlgebraExprs: Unit = {
  id: 'unit-g6a-algebra-exprs',
  title: '简单的代数式(六上)',
  intro: '用字母代替数 → 写代数式 → 代入求值 → 整理(合并同类项)。代数从这里起步 — 学会"字母也能当数用",后面的方程、函数才有立足之地。',
  concepts: [
    conceptAlgebraLetters,
    conceptAlgebraEval,
    conceptAlgebraMonomials,
    conceptAlgebraLikeTerms,
  ],
};
