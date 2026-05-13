import type { Concept } from '../../lib/types';

export const conceptDecimalTimesInt: Concept = {
  id: 'decimal-times-int',
  title: '小数乘整数',
  goal: '会算 0.7 × 3 这样的小数乘整数;理解可以转化成"几个十分之一加几次" — 把 0.7 想成 7 个 0.1,3 个 0.7 就是 21 个 0.1 = 2.1。',
  scenario: {
    text:
      '上海地铁起步价 4 元,然后每隔 6 公里再加 0.5 元。一个 18 公里的行程,加价部分是 3 段 × 0.5 元 — 怎么算?\n' +
      '0.5 × 3 = ? 你可能直觉就答 1.5。今天我们看看这种"小数 × 整数"的题为什么能这么算,怎么算得稳。',
  },
  explain: [
    { type: 'p', text: '小数乘整数的方法:**先按整数乘,再点上小数点**。比如 0.5 × 3:先算 5 × 3 = 15,再点小数点 — 因为 0.5 有 1 位小数,积也点 1 位:1.5。' },
    { type: 'p', text: '为什么:0.5 = 5 × 0.1。所以 0.5 × 3 = 5 × 0.1 × 3 = 15 × 0.1 = 1.5。' },
    { type: 'decimalAreaMini', columns: 10, rows: 3, xCount: 5, yCount: 3, xLabel: '每段 0.5', yLabel: '3 段', resultLabel: '15 个 0.1 = 1.5' },
    { type: 'callout', text: '关键陷阱:**别忘了点小数点!** 算完整数乘法 5×3=15,如果忘了点回小数点直接写 15,就错了。\n小数点的位置数法:**因数共有几位小数,积就有几位小数**。0.5 (1 位) × 3 (0 位) = 共 1 位,所以 1.5。' },
    { type: 'table', headers: ['题', '先按整数算', '点小数点', '积'], rows: [
      ['0.5 × 3',   '5 × 3 = 15',   '0.5 共 1 位 → 积 1 位', '1.5'],
      ['1.2 × 4',   '12 × 4 = 48',  '1.2 共 1 位 → 积 1 位', '4.8'],
      ['0.25 × 8',  '25 × 8 = 200', '0.25 共 2 位 → 积 2 位', '2.00 = 2'],
    ] },
  ],
  demo: {
    intro: '玩玩这个小数,点 ×10 看小数点怎么移动。理解之后,小数乘整数就是"先按整数算,再把小数点点回来"。',
    widget: { kind: 'decimalPointShifter', initial: '0.7', ops: [
      { label: '×10', type: 'mult10' },
      { label: '÷10', type: 'div10' },
      { label: '复位', type: 'reset' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill', stem: '0.6 × 5 = ＿＿', answer: '3', explain: '6×5=30,0.6 共 1 位,积点 1 位:3.0 = 3。' },
    { id: 'q2', level: 'base', kind: 'fill', stem: '1.2 × 4 = ＿＿', answer: '4.8', explain: '12×4=48,1.2 共 1 位,积 4.8。' },
    { id: 'q3', level: 'base', kind: 'choice', stem: '0.5 × 6 = ?',
      options: ['30', '3.0', '0.3', '0.30'],
      answerIndex: 1,
      explain: '5×6=30,0.5 共 1 位,积点 1 位:3.0(也就是 3)。\n陷阱:别忘了点小数点!' },
    { id: 'q4', level: 'base', kind: 'fill', stem: '0.25 × 4 = ＿＿', answer: '1', explain: '25×4=100,0.25 共 2 位,积点 2 位:1.00 = 1。' },
    { id: 'q5', level: 'base', kind: 'fill', stem: '2.5 × 3 = ＿＿', answer: '7.5', explain: '25×3=75,2.5 共 1 位,积 7.5。' },
    { id: 'q6', level: 'base', kind: 'fill', stem: '0.3 × 7 = ＿＿', answer: '2.1', explain: '3×7=21,0.3 共 1 位,积 2.1。' },
    { id: 'q7', level: 'plus', kind: 'fill', stem: '上海地铁某段加价 0.5 元/段,坐了 7 段。加价共 ＿＿ 元',
      answer: '3.5', explain: '0.5 × 7 = 3.5 元。' },
    { id: 'q8', level: 'plus', kind: 'fill', stem: '一斤苹果 6.8 元,妈妈买了 5 斤。共 ＿＿ 元',
      answer: '34', explain: '6.8 × 5 = 34 元。先算 68×5=340,6.8 共 1 位,积 34.0 = 34。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:小数乘整数为什么能"先按整数乘,再点小数点"?积有几位小数怎么数出来?',
};
