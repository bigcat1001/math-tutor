import type { Unit } from '../../../lib/types';
import { conceptPhyMass } from './concept-1';
import { conceptPhyDensityConcept } from './concept-2';
import { conceptPhyDensityMeasurement } from './concept-3';
import { conceptPhyDensityApplication } from './concept-4';

export const unitPhy8aDensity: Unit = {
  id: 'unit-phy8a-density',
  title: '质量与密度(八上)',
  intro: '物理基本量 — 质量(物体含物质多少)+ 密度(单位体积质量,ρ = m/V)。重点:ρ 是物质特性,可用于判定物质、解释冰浮水、气球升空。',
  concepts: [conceptPhyMass, conceptPhyDensityConcept, conceptPhyDensityMeasurement, conceptPhyDensityApplication],
};
