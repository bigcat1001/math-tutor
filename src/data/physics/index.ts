import type { Course } from '../../lib/types';
import { unitPhy8aMotion } from './unit-phy8a-motion';

// 物理 course — 单元会在后续 bundle 加入(沪教版初中物理八上→九下)
export const physicsCourse: Course = {
  id: 'huijiao-physics-grade8-9',
  title: '物理提前学 · 沪教版初中(八上→九下)',
  units: [
    unitPhy8aMotion,
    // 后续 bundle 注册
  ],
};
