import type { Unit } from '../../lib/types';
import { conceptRadicalIntro } from './concept-1';
import { conceptRadicalSimplify } from './concept-2';
import { conceptRadicalArithmetic } from './concept-3';

export const unitG8aRadicals: Unit = {
  id: 'unit-g8a-radicals',
  title: '二次根式(八上)',
  intro: '√a 的运算系统化 — 化简(提完全平方)和四则运算(加减看同类、乘除可钻根号)。八下及九年级解几何题的常用工具。',
  concepts: [conceptRadicalIntro, conceptRadicalSimplify, conceptRadicalArithmetic],
};
