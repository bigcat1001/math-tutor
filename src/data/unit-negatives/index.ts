import type { Unit } from '../../lib/types';
import { conceptWhyNegatives } from './concept-1-why-negatives';
import { conceptReadWrite } from './concept-2-read-write';
import { conceptNumberLine } from './concept-3-number-line';
import { conceptCompare } from './concept-4-compare';
import { conceptApply } from './concept-5-apply';

export const unitNegatives: Unit = {
  id: 'negatives',
  title: '正负数初步',
  intro: '生活里有很多"一对相反的事"——存钱和取钱、上楼和下楼、零上和零下。这个单元我们学一种新的数：负数，专门用来记这些相反的量；还会用一条"数轴"把所有的数排好队，看清谁大谁小。',
  concepts: [
    conceptWhyNegatives,
    conceptReadWrite,
    conceptNumberLine,
    conceptCompare,
    conceptApply,
  ],
};
