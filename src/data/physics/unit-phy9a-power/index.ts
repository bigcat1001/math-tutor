import type { Unit } from '../../../lib/types';
import { conceptPhyElectricWork } from './concept-1';
import { conceptPhyElectricPower } from './concept-2';
import { conceptPhyJouleHeating } from './concept-3';
import { conceptPhyElectricitySafety } from './concept-4';

export const unitPhy9aPower: Unit = {
  id: 'unit-phy9a-power',
  title: '电功率(九上)',
  intro: '电功 W = UIt + 电功率 P = UI + 焦耳定律 Q = I²Rt + 用电安全 — 把电能"用起来"的核心知识。',
  concepts: [conceptPhyElectricWork, conceptPhyElectricPower, conceptPhyJouleHeating, conceptPhyElectricitySafety],
};
