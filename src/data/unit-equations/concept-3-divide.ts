import type { Concept } from '../../lib/types';

export const conceptDivide: Concept = {
  id: 'solve-divide',
  title: '解 ax = b 类方程',
  goal: '看到形如 3x = 24 的方程,知道用"两边同除以 3"去掉左边的 ×3,得到 x = 8。',
  scenario: {
    text:
      '上海某菜场,3 包面粉一共 24 元。一包面粉多少钱?\n' +
      '设一包面粉 x 元,那么 3 包就是 3x 元,等于 24 元。方程:3x = 24。怎么求 x?',
  },
  explain: [
    { type: 'p', text: '3x = 24,要让 x 单独。左边的 ×3 怎么去掉?反着做 — **两边同除以 3**。' },
    { type: 'p', text: '两边同除以 3:左边 3x ÷ 3 = x,右边 24 ÷ 3 = 8。所以 x = 8。' },
    { type: 'callout', text: '关键陷阱:看到 3x = 24,**别用减法**!别写 x = 24 - 3 = 21 — 错!ax = b 里的 a 是**乘**在 x 上,要用**除法**消掉,不是减法。\n口诀:**加变减、减变加、乘变除、除变乘** — 反着做。' },
    { type: 'table', headers: ['步骤', '左边', '右边'], rows: [
      ['原方程', '3x', '24'],
      ['两边同除以 3', '3x ÷ 3 = x', '24 ÷ 3 = 8'],
      ['化简后的解', 'x', '8'],
    ] },
  ],
  demo: {
    intro: '看下面 3x = 24 怎么一步一步解。',
    widget: { kind: 'equationSteps', steps: [
      { equation: '3x = 24', note: '原方程' },
      { equation: '3x ÷ 3 = 24 ÷ 3', note: '两边同时除以 3' },
      { equation: 'x = 8', note: '化简,得到 x' },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'fill',
      stem: '解方程 4x = 32。x = ＿＿',
      answer: '8',
      explain: '两边同除以 4:x = 32 ÷ 4 = 8。' },
    { id: 'q2', level: 'base', kind: 'fill',
      stem: '解方程 5x = 35。x = ＿＿',
      answer: '7',
      explain: '两边同除以 5:x = 35 ÷ 5 = 7。' },
    { id: 'q3', level: 'base', kind: 'choice',
      stem: '解 3x = 24 时,最常见的错误是把 x 算成 21。错在哪?',
      options: [
        '没错',
        '用了减法 — 3x 不是"x + 3",而是"3 乘 x",要除不要减',
        '24 - 3 应该是 22',
        '应该乘 3'
      ],
      answerIndex: 1,
      explain: '陷阱:3x = 3×x,不是 3+x。要"反"3×x,反操作是 **÷3**,不是 -3。\n所以 x = 24 ÷ 3 = 8,不是 24 - 3 = 21。\n口诀:乘要变除,加要变减。' },
    { id: 'q4', level: 'base', kind: 'fill',
      stem: '解方程 7x = 42。x = ＿＿',
      answer: '6',
      explain: '7x = 42 → x = 42 ÷ 7 = 6。' },
    { id: 'q5', level: 'base', kind: 'truefalse',
      stem: '"解 6x = 30 时,两边同时乘以 6。"对还是错?',
      answer: false,
      explain: '错!左边是 6×x,要消掉 6 要做**反操作** — 除以 6,不是乘 6。\n两边同乘 6 会变成 36x = 180,问题没简单反而更复杂了。' },
    { id: 'q6', level: 'base', kind: 'fill',
      stem: '解方程 8x = 0。x = ＿＿',
      answer: '0',
      explain: '两边同除以 8:x = 0 ÷ 8 = 0。任何数乘 0 都是 0,所以 x = 0。' },
    { id: 'q7', level: 'plus', kind: 'fill',
      stem: '解方程 12 = 4x。x = ＿＿',
      answer: '3',
      explain: '哪边是 x 没关系。两边同除以 4:12 ÷ 4 = 3 = x。所以 x = 3。' },
    { id: 'q8', level: 'plus', kind: 'fill',
      stem: '一辆汽车 4 小时行 240 千米。每小时行 ＿＿ 千米。(用方程做:设每小时 x 千米,列方程 4x=240)',
      answer: '60',
      explain: '4x = 240 → x = 240 ÷ 4 = 60 千米/时。' },
  ],
  reflectPrompt: '今天最重要的一点是什么?说说看:看到 ax = b,为什么是除以 a,不是减 a?口诀是什么?',
};
