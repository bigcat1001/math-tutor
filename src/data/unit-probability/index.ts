import type { Unit } from '../../lib/types';
import { conceptEqualLikelihood } from './concept-1-equal-likelihood';
import { conceptFrequency } from './concept-2-frequency';
import { conceptFairGame } from './concept-3-fair-game';

export const unitProbability: Unit = {
  id: 'probability',
  title: '可能性',
  intro: '掷骰子、抓阄、转转盘 — 生活里有很多"结果不确定"的事。这单元学怎么用数学描述这种"不确定" — 多大可能性会出现哪个结果?游戏对每个人是不是公平的?',
  concepts: [conceptEqualLikelihood, conceptFrequency, conceptFairGame],
};
