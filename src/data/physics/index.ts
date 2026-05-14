import type { Course } from '../../lib/types';
import { unitPhy8aMotion } from './unit-phy8a-motion';
import { unitPhy8aSound } from './unit-phy8a-sound';
import { unitPhy8aLight } from './unit-phy8a-light';
import { unitPhy8aStates } from './unit-phy8a-states';
import { unitPhy8aDensity } from './unit-phy8a-density';
import { unitPhy8bForce } from './unit-phy8b-force';
import { unitPhy8bPressure } from './unit-phy8b-pressure';
import { unitPhy8bBuoyancy } from './unit-phy8b-buoyancy';
import { unitPhy8bSimpleMachines } from './unit-phy8b-simple-machines';
import { unitPhy9aThermal } from './unit-phy9a-thermal';
import { unitPhy9aCircuit } from './unit-phy9a-circuit';
import { unitPhy9aOhmsLaw } from './unit-phy9a-ohms-law';
import { unitPhy9aPower } from './unit-phy9a-power';
import { unitPhy9bElectromagnetic } from './unit-phy9b-electromagnetic';
import { unitPhy9bEnergy } from './unit-phy9b-energy';
import { unitPhy9bInformation } from './unit-phy9b-information';

// 物理 course — 单元会在后续 bundle 加入(沪教版初中物理八上→九下)
export const physicsCourse: Course = {
  id: 'huijiao-physics-grade8-9',
  title: '物理提前学 · 沪教版初中(八上→九下)',
  units: [
    unitPhy8aMotion,
    unitPhy8aSound,
    unitPhy8aLight,
    unitPhy8aStates,
    unitPhy8aDensity,
    unitPhy8bForce,
    unitPhy8bPressure,
    unitPhy8bBuoyancy,
    unitPhy8bSimpleMachines,
    unitPhy9aThermal,
    unitPhy9aCircuit,
    unitPhy9aOhmsLaw,
    unitPhy9aPower,
    unitPhy9bElectromagnetic,
    unitPhy9bEnergy,
    unitPhy9bInformation,
  ],
};
