import type { Unit } from '../../../lib/types';
import { conceptPhySoundSource } from './concept-1';
import { conceptPhySoundSpeed } from './concept-2';
import { conceptPhySoundCharacteristics } from './concept-3';
import { conceptPhySoundApplication } from './concept-4';

export const unitPhy8aSound: Unit = {
  id: 'unit-phy8a-sound',
  title: '声的世界(八上)',
  intro: '振动 → 声音;介质决定传播速度;三大特性(音调/响度/音色);应用(超声波/噪声治理)。',
  concepts: [conceptPhySoundSource, conceptPhySoundSpeed, conceptPhySoundCharacteristics, conceptPhySoundApplication],
};
