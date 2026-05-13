import type { Unit } from '../../lib/types';
import { conceptSaSegments } from './concept-1';
import { conceptSaAngles } from './concept-2';
import { conceptSaAngleOps } from './concept-3';

export const unitG6aSegmentsAngles: Unit = {
  id: 'unit-g6a-segments-angles',
  title: '线段与角(六上)',
  intro: '从"看图认识"升级到"严格定义" — 直线、射线、线段、角、余角、补角。初中几何的入口。',
  concepts: [conceptSaSegments, conceptSaAngles, conceptSaAngleOps],
};
