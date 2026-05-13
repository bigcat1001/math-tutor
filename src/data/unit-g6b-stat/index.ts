import type { Unit } from '../../lib/types';
import { conceptStatRandomness } from './concept-1';
import { conceptStatCollection } from './concept-2';
import { conceptStatCharts } from './concept-3';

export const unitG6bStat: Unit = {
  id: 'unit-g6b-stat',
  title: '可能性与统计图(六下)',
  intro:
    '5 上 可能性的深化 — 随机现象、频率与概率;数据怎么收集整理;条形图、折线图、扇形图各自适合什么场景。',
  concepts: [conceptStatRandomness, conceptStatCollection, conceptStatCharts],
};
