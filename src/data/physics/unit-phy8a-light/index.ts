import type { Unit } from '../../../lib/types';
import { conceptPhyLightPropagation } from './concept-1';
import { conceptPhyLightReflection } from './concept-2';
import { conceptPhyLightRefraction } from './concept-3';
import { conceptPhyLightLens } from './concept-4';

export const unitPhy8aLight: Unit = {
  id: 'unit-phy8a-light',
  title: '多彩的光(八上)',
  intro: '光的直线传播;反射定律(入射角=反射角);折射(空气↔水);凸透镜成像(照相机/放大镜/投影仪)。',
  concepts: [conceptPhyLightPropagation, conceptPhyLightReflection, conceptPhyLightRefraction, conceptPhyLightLens],
};
