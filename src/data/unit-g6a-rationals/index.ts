import type { Unit } from '../../lib/types';
import { conceptRationalsIntro } from './concept-1';
import { conceptRationalsAddSub } from './concept-2';
import { conceptRationalsMultDiv } from './concept-3';
import { conceptRationalsPower } from './concept-4';
import { conceptRationalsMixedOps } from './concept-5';

export const unitG6aRationals: Unit = {
  id: 'unit-g6a-rationals',
  title: '有理数(六上)',
  intro: '正式认识"有理数"这个家族:整数、分数、小数都装进来,加上正负号。六上整套新数学的地基。',
  concepts: [
    conceptRationalsIntro,
    conceptRationalsAddSub,
    conceptRationalsMultDiv,
    conceptRationalsPower,
    conceptRationalsMixedOps,
  ],
};
