import type { Unit } from '../../lib/types';
import { conceptDecimalTimesInt } from './concept-1-decimal-times-int';
import { conceptDecimalTimesDecimal } from './concept-2-decimal-times-decimal';
import { conceptProductQuotientChanges } from './concept-3-product-quotient-changes';
import { conceptDecimalDivision } from './concept-4-decimal-division';
import { conceptRepeatingDecimal } from './concept-5-repeating-decimal';
export const unitDecimals: Unit = {
  id: 'decimals',
  title: '小数乘除法',
  intro: '小数到处都有 — 上海地铁票价 4.5 元、苹果一斤 6.8 元、跑步用了 12.5 秒。学过小数加减法之后,这单元学小数怎么乘、怎么除,还有一个全新的概念 — 1÷3 算出来的"循环小数"。',
  concepts: [conceptDecimalTimesInt, conceptDecimalTimesDecimal, conceptProductQuotientChanges, conceptDecimalDivision, conceptRepeatingDecimal],
};
