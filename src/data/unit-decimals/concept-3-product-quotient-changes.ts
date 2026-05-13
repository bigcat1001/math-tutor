import type { Concept } from '../../lib/types';

export const conceptProductQuotientChanges: Concept = {
  id: 'product-quotient-changes',
  title: '积/商的变化规律',
  goal: '理解:**乘法**里一个因数 ×10,另一个不变 → 积 ×10;两个都 ×10 → 积 ×100。**除法**里被除数 ×10 → 商 ×10;除数 ×10 → 商 ÷10;被除数和除数同时 ×10 → 商不变。',
  scenario: {
    text:
      '你知道 6 × 4 = 24。那 60 × 4 是多少?6 × 40 呢?60 × 40 呢?不用重新算,有规律可循。\n' +
      '类似的:24 ÷ 6 = 4。那 240 ÷ 6、24 ÷ 60、240 ÷ 60 呢?',
  },
  explain: [
    { type: 'p', text: '**乘法规律**:一个因数变,另一个不变,积怎么变?' },
    { type: 'table', headers: ['题', '怎么变', '积'], rows: [
      ['6 × 4',     '基准', '24'],
      ['60 × 4',    '一个因数 ×10',  '240(积 ×10)'],
      ['6 × 40',    '另一个因数 ×10', '240(积 ×10)'],
      ['60 × 40',   '两个因数都 ×10', '2400(积 ×100)'],
    ] },
    { type: 'p', text: '**除法规律**:被除数和除数变,商怎么变?' },
    { type: 'table', headers: ['题', '怎么变', '商'], rows: [
      ['24 ÷ 6',   '基准',  '4'],
      ['240 ÷ 6',  '被除数 ×10',  '40(商 ×10)'],
      ['24 ÷ 60',  '除数 ×10',    '0.4(商 ÷10)'],
      ['240 ÷ 60', '都 ×10',      '4(商不变!)'],
    ] },
    { type: 'callout', text: '关键应用:**小数除法可以用"同时 ×10"消掉小数点!** 比如 0.6 ÷ 0.2 = 6 ÷ 2 = 3(两个都 ×10,商不变)。下一节专门讲。' },
  ],
  demo: {
    intro: '玩玩 ×10 / ÷10 按钮,看小数点怎么移。这就是"积/商变化"规律的视觉。',
    widget: { kind: 'decimalPointShifter', initial: '24', ops: [
      { label: '×10', type: 'mult10' },
      { label: '÷10', type: 'div10' },
      { label: '复位', type: 'reset' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill', stem: '已知 7 × 8 = 56,那 70 × 8 = ＿＿', answer: '560', explain: '一个因数 ×10,积 ×10:56 × 10 = 560。' },
    { id: 'q2', level: 'base', kind: 'fill', stem: '已知 12 × 5 = 60,那 12 × 50 = ＿＿', answer: '600', explain: '另一个因数 ×10,积 ×10:60 × 10 = 600。' },
    { id: 'q3', level: 'base', kind: 'fill', stem: '已知 8 × 9 = 72,那 80 × 90 = ＿＿', answer: '7200', explain: '两个因数都 ×10,积 ×100:72 × 100 = 7200。' },
    { id: 'q4', level: 'base', kind: 'fill', stem: '已知 36 ÷ 4 = 9,那 360 ÷ 4 = ＿＿', answer: '90', explain: '被除数 ×10,商 ×10:9 × 10 = 90。' },
    { id: 'q5', level: 'base', kind: 'choice', stem: '已知 36 ÷ 4 = 9,那 36 ÷ 40 = ?',
      options: ['90', '9', '0.9', '0.09'],
      answerIndex: 2,
      explain: '除数 ×10,商 ÷10:9 ÷ 10 = 0.9。' },
    { id: 'q6', level: 'base', kind: 'fill', stem: '已知 480 ÷ 6 = 80,那 4800 ÷ 60 = ＿＿', answer: '80', explain: '被除数和除数都 ×10,商不变,还是 80。' },
    { id: 'q7', level: 'plus', kind: 'fill', stem: '一支笔 0.5 元,买 10 支多少钱?100 支呢?(先填 10 支的钱)',
      answer: '5', explain: '0.5 × 10 = 5 元。小数点向右移 1 位。100 支就是 50 元。' },
    { id: 'q8', level: 'plus', kind: 'fill', stem: '已知 1.6 × 0.5 = 0.8,那 16 × 0.05 = ＿＿',
      answer: '0.8', explain: '1.6 × 10 = 16,0.5 ÷ 10 = 0.05,一个 ×10、一个 ÷10 相互抵消,积不变 = 0.8。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:除法里被除数和除数都 ×10,商为什么不变?这有什么用?',
};
