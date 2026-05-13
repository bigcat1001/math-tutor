import type { Concept } from '../../lib/types';

export const conceptSurfaceArea: Concept = {
  id: 'g5b-surface-area',
  title: '长方体的表面积',
  goal: '长方体表面积 = 6 个面面积之和 = 2 × (长×宽 + 长×高 + 宽×高);看到一个长方体能算出它的表面积。',
  scenario: {
    text:
      '给礼物做包装纸要多大?粉刷一面墙要多少漆?这些都是在问"表面积" — 也就是把这个立体的所有面展开铺平之后,一共有多大。\n' +
      '想象把一个鞋盒沿棱剪开摊平,你会得到 6 块长方形纸片 — 把这 6 块纸片的面积全部加起来,就是这个鞋盒的表面积。',
  },
  explain: [
    {
      type: 'p',
      text:
        '**表面积 = 6 个面的面积加起来。**\n' +
        '但长方体的 6 个面两两成对(上面=下面、左面=右面、前面=后面),所以只需算 3 对,再乘 2:\n' +
        '- 上下两面(长×宽)各一块,共 **2 × 长×宽**\n' +
        '- 前后两面(长×高)各一块,共 **2 × 长×高**\n' +
        '- 左右两面(宽×高)各一块,共 **2 × 宽×高**\n' +
        '三项加起来就是 **S = 2(lw + lh + wh)**。',
    },
    {
      type: 'cuboid3D',
      length: 4,
      width: 3,
      height: 2,
      unit: 'cm',
      showFormula: false,
    },
    {
      type: 'callout',
      text:
        '公式:**S = 2(lw + lh + wh)**\n' +
        '也可以展开写成 **S = 2lw + 2lh + 2wh**\n' +
        '其中 l=长、w=宽、h=高。记忆窍门:3 对面,每对算一次面积再乘 2。',
    },
    {
      type: 'cubeStacking',
      rows: 4,
      cols: 3,
      layers: 1,
      unit: 'cm',
      label: '底面长方形:长 4 宽 3,即 12 个 1cm² 小方格,面积 12 cm²',
    },
    {
      type: 'table',
      headers: ['面', '尺寸', '一块面积', '×2(对面)', '小计'],
      rows: [
        ['上下面', '4 cm × 3 cm', '12 cm²', '×2', '24 cm²'],
        ['前后面', '4 cm × 2 cm', '8 cm²', '×2', '16 cm²'],
        ['左右面', '3 cm × 2 cm', '6 cm²', '×2', '12 cm²'],
        ['**合计**', '', '', '', '**52 cm²**'],
      ],
    },
  ],
  demo: {
    intro: '展开图把 6 个面铺平展示。拖动滑块改变长、宽、高,观察展开图各部分如何变化,并核对 S = 2(lw + lh + wh) 的计算结果。',
    widget: {
      kind: 'boxNet',
      length: 4,
      width: 3,
      height: 2,
      unit: 'cm',
    },
  },
  exercises: [
    {
      id: 'q1',
      level: 'base',
      kind: 'fill',
      stem: '一个长方体长 4 cm、宽 3 cm、高 2 cm,表面积是多少 cm²?',
      answer: '52',
      explain:
        'S = 2(lw + lh + wh) = 2(4×3 + 4×2 + 3×2) = 2(12 + 8 + 6) = 2 × 26 = **52 cm²**。',
    },
    {
      id: 'q2',
      level: 'base',
      kind: 'choice',
      stem: '长方体表面积的正确公式是?',
      options: ['lwh', '2(lw + lh + wh)', 'l + w + h', 'lw'],
      answerIndex: 1,
      explain:
        '表面积 = 6 个面面积之和。3 对对面各算一次再乘 2,公式为 S = 2(lw + lh + wh)。\n' +
        '- lwh 是体积公式\n' +
        '- l+w+h 只是三边之和,没有面积\n' +
        '- lw 只是底面一块面积',
    },
    {
      id: 'q3',
      level: 'base',
      kind: 'fill',
      stem: '一个正方体边长 5 cm,表面积是多少 cm²?',
      answer: '150',
      explain:
        '正方体 6 个面全是正方形,每个面面积 = 5×5 = 25 cm²。\n' +
        'S = 6 × 25 = **150 cm²**。\n' +
        '(也可用公式 S = 2(5×5 + 5×5 + 5×5) = 2×75 = 150 ✓)',
    },
    {
      id: 'q4',
      level: 'base',
      kind: 'fill',
      stem: '一个礼盒长 20 cm、宽 15 cm、高 10 cm,包装纸至少需要多少 cm²?',
      answer: '1300',
      explain:
        'S = 2(lw + lh + wh)\n' +
        '= 2(20×15 + 20×10 + 15×10)\n' +
        '= 2(300 + 200 + 150)\n' +
        '= 2 × 650\n' +
        '= **1300 cm²**',
    },
    {
      id: 'q5',
      level: 'base',
      kind: 'truefalse',
      stem: '"两个完全相同的长方体,表面积一定相等。"这句话对吗?',
      answer: true,
      explain:
        '对!两个"完全相同"的长方体意味着长、宽、高三个尺寸完全一样,代入 S = 2(lw + lh + wh) 结果自然相同。\n' +
        '表面积由 l、w、h 唯一确定,形状完全相同则表面积必定相等。',
    },
    {
      id: 'q6',
      level: 'base',
      kind: 'choice',
      stem: '一个没有盖子的鱼缸,长 50 cm、宽 30 cm、高 20 cm。需要玻璃的面积是多少 cm²?',
      options: ['5400', '4700', '7200', '3000'],
      answerIndex: 1,
      explain:
        '没盖子 = 去掉顶面一块(长×宽 = 50×30 = 1500 cm²)。\n' +
        '完整表面积 = 2(50×30 + 50×20 + 30×20) = 2(1500 + 1000 + 600) = 2×3100 = 6200 cm²。\n' +
        '去掉顶面:6200 - 1500 = **4700 cm²**。\n' +
        '(也可直接算:底面 50×30 + 前后 2×50×20 + 左右 2×30×20 = 1500 + 2000 + 1200 = 4700 ✓)',
    },
    {
      id: 'q7',
      level: 'plus',
      kind: 'fill',
      stem: '一个正方体的表面积是 96 cm²,边长是多少 cm?',
      answer: '4',
      explain:
        '设边长为 a cm。\n' +
        '6a² = 96\n' +
        'a² = 96 ÷ 6 = 16\n' +
        'a = √16 = **4 cm**',
    },
    {
      id: 'q8',
      level: 'plus',
      kind: 'fill',
      stem: '一个长方体长 5 cm、宽 4 cm、高 h cm,表面积是 76 cm²,h 等于多少?',
      answer: '2',
      explain:
        'S = 2(lw + lh + wh) = 76\n' +
        '2(5×4 + 5×h + 4×h) = 76\n' +
        '2(20 + 5h + 4h) = 76\n' +
        '2(20 + 9h) = 76\n' +
        '20 + 9h = 38\n' +
        '9h = 18\n' +
        'h = **2 cm**',
    },
  ],
  reflectPrompt:
    '表面积公式怎么记?为什么是"2×(三对面积)"?长方体没盖的话怎么算(比如鱼缸)?正方体表面积怎么简化?',
};
