import type { Concept } from '../../lib/types';

export const conceptDecimalDivision: Concept = {
  id: 'decimal-division',
  title: '小数除法(除整数 / 除小数)',
  goal: '会算 7.2 ÷ 3 这样的小数除以整数;会处理 7.2 ÷ 0.3 这样的小数除以小数 — 利用"被除数除数同时 ×10"消掉小数点。',
  scenario: {
    text:
      '一包饼干 7.2 元,3 个朋友均分。每人付多少?\n' +
      '7.2 ÷ 3 = ?\n' +
      '更难一点:一根 7.2 米的绳子,每 0.3 米剪一段,能剪几段?\n' +
      '7.2 ÷ 0.3 = ?',
  },
  explain: [
    { type: 'p', text: '**小数 ÷ 整数**:按整数除法的步骤算,商的小数点跟被除数对齐。例 7.2 ÷ 3:7 ÷ 3 商 2 余 1,带下 2 变 12,12 ÷ 3 = 4,所以 2.4。' },
    { type: 'p', text: '**小数 ÷ 小数**:用上一节的"商不变"规律 — 被除数和除数**同时 ×10**(或 ×100、×1000),把除数变成整数,再按"小数除整数"做。' },
    { type: 'p', text: '例 7.2 ÷ 0.3:同时 ×10 → 72 ÷ 3 = 24。所以 7.2 ÷ 0.3 = 24。' },
    { type: 'equationFlowMini', steps: [
      { label: '原题', text: '7.2 ÷ 0.3' },
      { label: '同乘', text: '都 ×10' },
      { label: '转化', text: '72 ÷ 3' },
      { label: '求商', text: '= 24' },
    ] },
    { type: 'callout', text: '关键陷阱:**同时 ×10 或 ÷10 时,被除数和除数都要做!** 只对一个做,商就变了。\n例如 7.2 ÷ 0.3,如果只把 0.3 ×10 变 3,被除数还是 7.2,商就成了 7.2 ÷ 3 = 2.4(错!)。\n正确做法:**两个一起 ×10**,7.2 → 72,0.3 → 3,商 24 ✓。' },
    { type: 'table', headers: ['题', '怎么做', '商'], rows: [
      ['7.2 ÷ 3', '直接算,小数点对齐', '2.4'],
      ['7.2 ÷ 0.3', '同时 ×10 → 72 ÷ 3', '24'],
      ['0.6 ÷ 0.2', '同时 ×10 → 6 ÷ 2', '3'],
      ['0.15 ÷ 0.3', '同时 ×10 → 1.5 ÷ 3', '0.5'],
    ] },
  ],
  demo: {
    intro: '看小数点同时移动 — 这就是"消掉小数点"的视觉。',
    widget: { kind: 'decimalPointShifter', initial: '0.6', ops: [
      { label: '×10', type: 'mult10' },
      { label: '÷10', type: 'div10' },
      { label: '复位', type: 'reset' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill', stem: '6.3 ÷ 3 = ＿＿', answer: '2.1', explain: '小数 ÷ 整数:直接除,2.1。' },
    { id: 'q2', level: 'base', kind: 'fill', stem: '8.4 ÷ 4 = ＿＿', answer: '2.1', explain: '直接除:2.1。' },
    { id: 'q3', level: 'base', kind: 'fill', stem: '0.6 ÷ 0.2 = ＿＿', answer: '3', explain: '同时 ×10 → 6 ÷ 2 = 3。' },
    { id: 'q4', level: 'base', kind: 'fill', stem: '7.2 ÷ 0.3 = ＿＿', answer: '24', explain: '同时 ×10 → 72 ÷ 3 = 24。' },
    { id: 'q5', level: 'base', kind: 'choice', stem: '算 4.8 ÷ 0.6,最简单的办法是?',
      options: [
        '先算 4.8 ÷ 6,再 ÷10',
        '同时 ×10 → 48 ÷ 6',
        '同时 ÷10 → 0.48 ÷ 0.06',
        '直接除,不变形',
      ],
      answerIndex: 1,
      explain: '同时 ×10:48 ÷ 6 = 8。这是最简洁的。' },
    { id: 'q6', level: 'base', kind: 'fill', stem: '0.36 ÷ 0.04 = ＿＿', answer: '9', explain: '同时 ×100 → 36 ÷ 4 = 9。' },
    { id: 'q7', level: 'plus', kind: 'fill', stem: '一根 6.3 米的绳子,每 0.9 米剪一段,能剪 ＿＿ 段',
      answer: '7', explain: '6.3 ÷ 0.9 → 同时 ×10 → 63 ÷ 9 = 7 段。' },
    { id: 'q8', level: 'plus', kind: 'choice', stem: '算 7.2 ÷ 0.3,小李只把除数 0.3 ×10 变成 3,被除数还是 7.2,算出 2.4。他错在哪?',
      options: [
        '没错,2.4 对',
        '被除数也要 ×10 变 72,商应该是 24',
        '除数不该变',
        '应该 ÷10 不是 ×10',
      ],
      answerIndex: 1,
      explain: '陷阱:**两边要一起 ×10**,只动一边商就变了。\n正确:7.2 → 72,0.3 → 3,商 24。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:为什么 7.2 ÷ 0.3 = 24 而不是 2.4?"消掉小数点"是怎么做的?',
};
