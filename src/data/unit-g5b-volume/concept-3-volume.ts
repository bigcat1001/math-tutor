import type { Concept } from '../../lib/types';

export const conceptVolume: Concept = {
  id: 'g5b-volume',
  title: '长方体的体积',
  goal: '长方体体积 = 长 × 宽 × 高;单位 cm³ / m³;理解"为什么"是这样算 — 底面每层有"长×宽"个单位方块,有"高"那么多层。',
  scenario: {
    text:
      '鱼缸能装多少水?储水罐体积多大?这些都是在问"体积" — 也就是这个物体占了多少立体空间。\n' +
      '体积和表面积不一样:表面积是"包了多少面",体积是"里面塞了多少"。就像知道一个箱子外面要多少包装纸(表面积)和知道里面能装多少货(体积)是两件事。',
  },
  explain: [
    {
      type: 'p',
      text:
        '**体积 = 长 × 宽 × 高**,单位是 **cm³**(立方厘米)、**dm³**(立方分米)、**m³**(立方米)。\n' +
        '注意:体积单位是"立方"——三维的,不是面积的"平方"。\n\n' +
        '为什么这样算?答案是"数方块"——把长方体想象成一层一层叠起来的 1cm³ 小方块。',
    },
    {
      type: 'cubeStacking',
      rows: 4,
      cols: 3,
      layers: 1,
      unit: 'cm',
      label: '第一层:4×3=12 个 1cm³ 方块',
    },
    {
      type: 'cubeStacking',
      rows: 4,
      cols: 3,
      layers: 2,
      unit: 'cm',
      label: '叠 2 层:12 × 2 = 24 个方块',
    },
    {
      type: 'callout',
      text:
        '公式:**V = 长 × 宽 × 高**\n' +
        '对正方体(长=宽=高=边长 a):V = a × a × a = **a³**\n' +
        '记忆方式:底面一层有"长×宽"块,叠了"高"那么多层,所以总数 = 长×宽×高。',
    },
    {
      type: 'cuboid3D',
      length: 4,
      width: 3,
      height: 2,
      unit: 'cm',
      showFormula: true,
    },
    {
      type: 'p',
      text:
        '注意单位:cm³ 不是 cm²!**立方厘米**表示**立体**的大小 — 1 cm³ 就是边长 1 cm 的小方块占的空间。\n' +
        '- 面积单位:cm²(平方厘米)— 二维,用于算"面"\n' +
        '- 体积单位:cm³(立方厘米)— 三维,用于算"体"\n' +
        '常见换算:1 dm³ = 1000 cm³;1 m³ = 1000000 cm³(= 1000 dm³)。',
    },
  ],
  demo: {
    intro: '拖动滑块改变长、宽、高,观察长方体体积的变化。打开"单位方块"可以直观看到里面排列的 1 cm³ 小方块,验证体积 = 长×宽×高 的计算。',
    widget: {
      kind: 'cuboid3D',
      length: 5,
      width: 4,
      height: 3,
      unit: 'cm',
      showFormula: true,
      showUnitCubes: true,
    },
  },
  exercises: [
    {
      id: 'q1',
      level: 'base',
      kind: 'fill',
      stem: '一个长方体长 5 cm、宽 4 cm、高 3 cm,体积是多少 cm³?',
      answer: '60',
      explain:
        'V = 长 × 宽 × 高 = 5 × 4 × 3 = **60 cm³**。\n' +
        '可以理解为:底面一层有 5×4=20 个方块,共 3 层,总共 20×3=60 个 1cm³ 方块。',
    },
    {
      id: 'q2',
      level: 'base',
      kind: 'choice',
      stem: '长方体体积的正确公式是?',
      options: ['lw', 'l+w+h', 'l×w×h', '2(lw+lh+wh)'],
      answerIndex: 2,
      explain:
        'V = l×w×h(长×宽×高)。\n' +
        '- lw 是一个面的面积,二维的\n' +
        '- l+w+h 只是三边之和,没有实际几何意义\n' +
        '- 2(lw+lh+wh) 是表面积公式,不是体积\n' +
        '体积要"三维相乘"才能得到立方单位。',
    },
    {
      id: 'q3',
      level: 'base',
      kind: 'fill',
      stem: '一个正方体边长 4 cm,体积是多少 cm³?',
      answer: '64',
      explain:
        '正方体长=宽=高=4 cm。\n' +
        'V = 4 × 4 × 4 = **64 cm³**。\n' +
        '也可以写成 V = 4³ = 64 cm³。',
    },
    {
      id: 'q4',
      level: 'base',
      kind: 'fill',
      stem: '一个鱼缸长 50 cm、宽 30 cm、高 40 cm,最多能装水多少 cm³?',
      answer: '60000',
      explain:
        'V = 50 × 30 × 40\n' +
        '= 1500 × 40\n' +
        '= **60 000 cm³**\n' +
        '(鱼缸能装的水量 = 鱼缸内部体积,这里假设鱼缸装满。)',
    },
    {
      id: 'q5',
      level: 'base',
      kind: 'truefalse',
      stem: '"体积的单位是 cm³,不是 cm²。"这句话对吗?',
      answer: true,
      explain:
        '对!cm²(平方厘米)是面积单位 — 二维;cm³(立方厘米)是体积单位 — 三维。\n' +
        '1 cm³ = 边长 1 cm 的小正方体所占的空间,三个维度都乘了 cm,所以是"三次方"。',
    },
    {
      id: 'q6',
      level: 'base',
      kind: 'fill',
      stem: '一层有 6 个 1 cm³ 方块,共叠了 5 层,体积是多少(个 1 cm³)?',
      answer: '30',
      explain:
        '体积 = 每层方块数 × 层数 = 6 × 5 = **30 个 1 cm³**,即体积为 30 cm³。\n' +
        '这正是 V = 长×宽×高 的直觉来源:底面一层 6 块,高度方向叠 5 层。',
    },
    {
      id: 'q7',
      level: 'plus',
      kind: 'fill',
      stem: '一个长方体体积是 120 cm³,长 6 cm,宽 4 cm,高是多少 cm?',
      answer: '5',
      explain:
        'V = 长 × 宽 × 高\n' +
        '120 = 6 × 4 × 高\n' +
        '120 = 24 × 高\n' +
        '高 = 120 ÷ 24 = **5 cm**\n' +
        '也可以用 高 = V ÷ (长×宽) = 120 ÷ (6×4) = 120 ÷ 24 = 5 来记公式的逆用。',
    },
    {
      id: 'q8',
      level: 'plus',
      kind: 'choice',
      stem: '一个正方体的表面积是 54 cm²,它的体积是多少 cm³?',
      options: ['27', '64', '125', '144'],
      answerIndex: 0,
      explain:
        '设正方体边长为 a cm。\n' +
        '表面积 = 6a² = 54\n' +
        'a² = 54 ÷ 6 = 9\n' +
        'a = 3 cm\n' +
        '体积 V = a³ = 3³ = **27 cm³**。',
    },
  ],
  reflectPrompt:
    '体积公式为什么是长×宽×高?用"数方块"怎么理解?体积单位 cm³ 和面积单位 cm² 有什么区别?正方体的体积怎么算?',
};
