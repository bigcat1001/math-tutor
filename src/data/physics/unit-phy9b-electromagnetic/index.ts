import type { Unit } from '../../../lib/types';
import { conceptPhyMagnetism } from './concept-1';
import { conceptPhyCurrentMagnetism } from './concept-2';
import { conceptPhyElectromagneticInduction } from './concept-3';
import { conceptPhyMotorGenerator } from './concept-4';

export const unitPhy9bElectromagnetic: Unit = {
  id: 'unit-phy9b-electromagnetic',
  title: '电与磁(九下)',
  intro: '从冰箱贴 + 指南针开始 — 磁现象 + 电流的磁效应(奥斯特实验)+ 电磁感应(法拉第)+ 电动机/发电机。打通"电"和"磁"的 4 节课,人类工业革命的核心物理基础。',
  concepts: [
    conceptPhyMagnetism,
    conceptPhyCurrentMagnetism,
    conceptPhyElectromagneticInduction,
    conceptPhyMotorGenerator,
  ],
};
