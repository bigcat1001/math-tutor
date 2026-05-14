import type { Unit } from '../../../lib/types';
import { conceptPhyEmWaves } from './concept-1';
import { conceptPhyModernCommunication } from './concept-2';
import { conceptPhyEnergySources } from './concept-3';
import { conceptPhyFutureEnergy } from './concept-4';

export const unitPhy9bInformation: Unit = {
  id: 'unit-phy9b-information',
  title: '信息与能源(九下)',
  intro: '从 WiFi + 手机信号开始 — 电磁波(看不见的信使)+ 现代通讯(光纤、卫星、5G)+ 能源(一次/二次、可再生/不可再生)+ 新能源与未来。物理学最贴近生活的一章,也是初中物理的收尾。',
  concepts: [
    conceptPhyEmWaves,
    conceptPhyModernCommunication,
    conceptPhyEnergySources,
    conceptPhyFutureEnergy,
  ],
};
