import type { Unit } from '../../lib/types';
import { conceptRtProperties } from './concept-1';
import { conceptRtAngleBisectorMedian } from './concept-2';
import { conceptRtPythagoras } from './concept-3';
import { conceptRtPythagorasConverse } from './concept-4';

export const unitG8aRightTriangle: Unit = {
  id: 'unit-g8a-right-triangle',
  title: '直角三角形与勾股定理(八上)',
  intro: '直角三角形的特殊性质(两锐角互余、HL 判定、斜边中线 = 半斜边)+ 勾股定理(中国古代"勾三股四弦五")+ 勾股逆定理。初二几何核心。',
  concepts: [conceptRtProperties, conceptRtAngleBisectorMedian, conceptRtPythagoras, conceptRtPythagorasConverse],
};
