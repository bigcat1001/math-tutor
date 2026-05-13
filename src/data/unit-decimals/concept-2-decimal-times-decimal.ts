import type { Concept } from '../../lib/types';

export const conceptDecimalTimesDecimal: Concept = {
  id: 'decimal-times-decimal',
  title: '小数乘小数',
  goal: '会算 0.4 × 0.5 这样的小数乘小数。方法跟乘整数一样:**先按整数乘,再点小数点 — 但点的位数 = 两个因数的小数位数之和**。',
  scenario: {
    text:
      '一块边长 0.5 米的方形花砖,面积是多少平方米?\n' +
      '0.5 × 0.5 = ?(不是 1!)用刚学的方法:5×5=25,两个因数都是 1 位小数,共 2 位 → 积 0.25 平方米。',
  },
  explain: [
    { type: 'p', text: '小数 × 小数,跟前面一样:**先按整数乘,再点小数点**。但**点小数点的位数 = 两个因数的小数位数加起来**。' },
    { type: 'p', text: '例 0.4 × 0.5:先按整数:4 × 5 = 20。0.4 有 1 位小数,0.5 也有 1 位 → 共 2 位 → 积点 2 位:0.20(末尾的 0 可以去掉,即 0.2)。' },
    { type: 'decimalAreaMini', columns: 10, rows: 10, xCount: 4, yCount: 5, xLabel: '0.4', yLabel: '0.5', resultLabel: '20/100 = 0.20' },
    { type: 'callout', text: '关键陷阱:**两个因数都是小数时,积的小数位数是两位加起来 — 别只点 1 位!**\n0.4 × 0.5 = 0.2(不是 2 或 0.20 留 0,但 0.20 也对,化简是 0.2)。' },
    { type: 'table', headers: ['题', '整数乘', '位数总和', '积'], rows: [
      ['0.4 × 0.5', '4×5=20', '1+1=2', '0.20 = 0.2'],
      ['0.3 × 0.2', '3×2=6', '1+1=2', '0.06'],
      ['1.5 × 0.4', '15×4=60', '1+1=2', '0.60 = 0.6'],
      ['0.25 × 0.4', '25×4=100', '2+1=3', '0.100 = 0.1'],
    ] },
  ],
  demo: {
    intro: '看小数点怎么移动:0.4 ×10 = 4,把 0.4 的小数点向右移 1 位变成 4。算完积之后再把小数点向左移回来 — 移的位数等于两个因数共有几位小数。',
    widget: { kind: 'decimalPointShifter', initial: '0.4', ops: [
      { label: '×10', type: 'mult10' },
      { label: '÷10', type: 'div10' },
      { label: '复位', type: 'reset' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill', stem: '0.3 × 0.2 = ＿＿', answer: '0.06', explain: '3×2=6,两数共 2 位,点 2 位:0.06。' },
    { id: 'q2', level: 'base', kind: 'fill', stem: '0.5 × 0.4 = ＿＿', answer: '0.2', explain: '5×4=20,共 2 位,点 2 位:0.20 = 0.2。' },
    { id: 'q3', level: 'base', kind: 'fill', stem: '0.5 × 0.5 = ＿＿', answer: '0.25', explain: '5×5=25,共 2 位,点 2 位:0.25。' },
    { id: 'q4', level: 'base', kind: 'choice', stem: '0.2 × 0.3 = ?',
      options: ['0.6', '0.06', '6', '6.0'],
      answerIndex: 1,
      explain: '2×3=6,共 2 位,积 0.06。\n陷阱:别只点 1 位写 0.6 — 两个 1 位小数相乘,积要点 2 位。' },
    { id: 'q5', level: 'base', kind: 'fill', stem: '1.5 × 0.4 = ＿＿', answer: '0.6', explain: '15×4=60,共 2 位,0.60 = 0.6。' },
    { id: 'q6', level: 'base', kind: 'fill', stem: '0.25 × 0.4 = ＿＿', answer: '0.1', explain: '25×4=100,共 3 位,0.100 = 0.1。' },
    { id: 'q7', level: 'plus', kind: 'fill', stem: '边长 0.3 米的方形布,面积是 ＿＿ 平方米',
      answer: '0.09', explain: '0.3 × 0.3 = 0.09 平方米。\n3×3=9,共 2 位,积 0.09。' },
    { id: 'q8', level: 'plus', kind: 'fill', stem: '一辆汽车每升油跑 11.2 千米,2.5 升能跑 ＿＿ 千米',
      answer: '28', explain: '11.2 × 2.5 = 28。先算 112×25=2800,11.2 共 1 位、2.5 共 1 位 → 积点 2 位:28.00 = 28。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:0.3 × 0.2 为什么不是 0.6 而是 0.06?积的小数位数怎么数?',
};
