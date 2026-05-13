import type { Concept } from '../../lib/types';

export const conceptVolumeUnits: Concept = {
  id: 'g5b-volume-units',
  title: '体积/容积单位换算',
  goal:
    '1 m³ = 1 000 000 cm³(不是 100!);1 L = 1 dm³ = 1000 cm³ = 1000 mL;' +
    '核心规律:边长 ×N → 体积 ×N³。',
  scenario: {
    text:
      '水桶能装 5 升水,合多少立方厘米?\n' +
      '很多同学知道 1 L = 1000 mL,就以为 5 L = 5000 mL 换成 cm³ 也是 5000 — 其实没问题,5000 mL 恰好对!\n' +
      '但有人错记成 5 L = 500 cm³,这就差了 10 倍。关键在于:1 mL = 1 cm³,1 L = 1000 mL = 1000 cm³。' +
      '今天我们把体积单位和容积单位的关系彻底理清。',
  },
  explain: [
    {
      type: 'p',
      text:
        '**体积单位**从小到大:cm³(立方厘米)< dm³(立方分米)< m³(立方米)。\n' +
        '**容积单位**从小到大:mL(毫升)< L(升)。\n\n' +
        '它们之间有等价关系:\n' +
        '- 1 L = 1 dm³(一个 10cm×10cm×10cm 的盒子恰好能装 1 L 水)\n' +
        '- 1 mL = 1 cm³\n' +
        '- 1 L = 1000 mL = 1000 cm³',
    },
    {
      type: 'unitConversion3D',
      bigSide: 1,
      bigUnit: 'm',
      smallSide: 100,
      smallUnit: 'cm',
      label: '1 m³ 里藏了多少 1 cm³?',
    },
    {
      type: 'callout',
      text:
        '**关键陷阱 — 别把面积和体积搞混!**\n\n' +
        '1 m² = **10 000** cm² ← 这是面积(二维)\n' +
        '1 m³ = **1 000 000** cm³ ← 这是体积(三维)\n\n' +
        '为什么?\n' +
        '边长关系:1 m = 100 cm\n' +
        '面积:100 cm × 100 cm = 100² = 10 000 倍\n' +
        '体积:100 cm × 100 cm × 100 cm = 100³ = **1 000 000** 倍\n\n' +
        '记住:边长 ×100 → 面积 ×10000 → 体积 ×1000000',
    },
    {
      type: 'p',
      text:
        '容积是给"能装多少东西"准备的单位。\n' +
        '- 1 L = 1 dm³ — 一个 10 cm × 10 cm × 10 cm 的正方体盒子正好能装 1 升水\n' +
        '- 1 mL = 1 cm³ — 一个边长 1 cm 的小正方体能装 1 毫升水\n\n' +
        '换算口诀:**升对应立方分米,毫升对应立方厘米**。',
    },
    {
      type: 'table',
      headers: ['体积单位', '容积单位', '关系'],
      rows: [
        ['1 m³', '1 kL(千升)', '1 m³ = 1000 L = 1 kL'],
        ['1 dm³', '1 L(升)', '1 dm³ = 1 L'],
        ['1 cm³', '1 mL(毫升)', '1 cm³ = 1 mL'],
      ],
    },
  ],
  demo: {
    intro:
      '点"放大看里面",亲眼看清 1 m³ 里到底能排下多少个 1 cm³ 小方块。' +
      '答案是 100×100×100 = **1 000 000 个**,不是 100 个!可以反复点 ▶ 看。',
    widget: {
      kind: 'unitConversion3D',
      bigSide: 1,
      bigUnit: 'm',
      smallSide: 100,
      smallUnit: 'cm',
      label: '1 m³ 里藏了多少 1 cm³?',
    },
  },
  exercises: [
    {
      id: 'q1',
      level: 'base',
      kind: 'fill',
      stem: '1 m³ = ＿＿ cm³',
      answer: '1000000',
      explain:
        '1 m = 100 cm,所以 1 m³ = 100 cm × 100 cm × 100 cm = 100³ = **1 000 000 cm³**。\n' +
        '注意:不是 100 cm³,也不是 10 000 cm³,而是 **1 000 000**。',
    },
    {
      id: 'q2',
      level: 'base',
      kind: 'fill',
      stem: '1 dm³ = ＿＿ cm³',
      answer: '1000',
      explain:
        '1 dm = 10 cm,所以 1 dm³ = 10 cm × 10 cm × 10 cm = 10³ = **1000 cm³**。\n' +
        '这也是为什么 1 L = 1 dm³ = 1000 mL — 边长 10 倍,体积 1000 倍。',
    },
    {
      id: 'q3',
      level: 'base',
      kind: 'choice',
      stem: '1 L = ?',
      options: ['1 cm³', '1 dm³', '1 m³', '100 cm³'],
      answerIndex: 1,
      explain:
        '1 L = 1 dm³。一个 10 cm × 10 cm × 10 cm 的正方体容积恰好是 1 升。\n' +
        '注意:1 mL = 1 cm³,不是 1 L = 1 cm³。',
    },
    {
      id: 'q4',
      level: 'base',
      kind: 'fill',
      stem: '5 L = ＿＿ mL',
      answer: '5000',
      explain:
        '1 L = 1000 mL,所以 5 L = 5 × 1000 = **5000 mL**。\n' +
        '同理 5 L = 5 dm³ = 5000 cm³(因为 1 mL = 1 cm³,5000 mL = 5000 cm³)。',
    },
    {
      id: 'q5',
      level: 'base',
      kind: 'truefalse',
      stem: '"1 m³ = 100 cm³。"这句话对吗?',
      answer: false,
      explain:
        '错!这是最常见的陷阱。\n' +
        '1 m³ = **1 000 000 cm³**,不是 100 cm³。\n' +
        '100 cm³ 只是一个很小的盒子(比如 5 cm × 4 cm × 5 cm),而 1 m³ 相当于 100 万个这样的 1 cm³ 小方块。',
    },
    {
      id: 'q6',
      level: 'base',
      kind: 'fill',
      stem: '一个鱼缸体积 6 dm³,合多少升?',
      answer: '6',
      explain:
        '1 dm³ = 1 L,所以 6 dm³ = **6 L**。\n' +
        '体积 dm³ 和容积 L 是一一对应的关系,数字不变,只是换了单位的叫法。',
    },
    {
      id: 'q7',
      level: 'plus',
      kind: 'fill',
      stem: '一个长方体 10 cm × 10 cm × 10 cm,体积是 1000 cm³,合多少升?',
      answer: '1',
      explain:
        '先换算:1000 cm³ = 1000 mL = 1 L。\n' +
        '也可以直接想:10 cm = 1 dm,所以 10 cm × 10 cm × 10 cm = 1 dm³ = **1 L**。\n' +
        '这正是"1 升 = 1 立方分米"的直观来源。',
    },
    {
      id: 'q8',
      level: 'plus',
      kind: 'choice',
      stem: '2.5 m³ = ? cm³',
      options: ['25000', '250000', '2500000', '25000000'],
      answerIndex: 2,
      explain:
        '1 m³ = 1 000 000 cm³,所以 2.5 m³ = 2.5 × 1 000 000 = **2 500 000 cm³**。\n' +
        '常见错误:\n' +
        '- 选 25 000:只乘了 10 000(用了面积换算)\n' +
        '- 选 250 000:乘了 100 000,漏了一个 10\n' +
        '记住:m³ → cm³ 要 × 1 000 000(一百万)。',
    },
  ],
  reflectPrompt:
    '为什么 1 m³ = 1 000 000 cm³,不是 100?说说看:1 m = 100 cm 是一维的,体积是三维的,为什么三维要算 100 的几次方?还有,1 L 等于多少 cm³?',
};
