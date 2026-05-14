import type { Unit } from '../../../lib/types';
import { conceptPhyResistance } from './concept-1';
import { conceptPhyOhmsLawMain } from './concept-2';
import { conceptPhySeriesResistance } from './concept-3';
import { conceptPhyParallelResistance } from './concept-4';

export const unitPhy9aOhmsLaw: Unit = {
  id: 'unit-phy9a-ohms-law',
  title: '欧姆定律(九上)',
  intro: 'I = U/R 电学黄金公式 + 串/并联电路的电阻规律。',
  concepts: [conceptPhyResistance, conceptPhyOhmsLawMain, conceptPhySeriesResistance, conceptPhyParallelResistance],
};
