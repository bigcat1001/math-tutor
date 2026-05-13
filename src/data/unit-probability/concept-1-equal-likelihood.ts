import type { Concept } from '../../lib/types';

export const conceptEqualLikelihood: Concept = {
  id: 'equal-likelihood',
  title: '等可能事件 + 用分数表示可能性',
  goal: '知道"等可能"意思是几种结果出现机会相等;会用分数表示可能性:**P(某结果) = 有利结果数 / 总结果数**。',
  scenario: {
    text:
      '抓阄、抽签、扔硬币、摇骰子 — 这些游戏每个人都接受为"公平",因为每种结果出现的可能性是**一样的**。\n' +
      '这种"一样"在数学里叫"等可能"。今天学怎么用分数把这种可能性写出来。',
  },
  explain: [
    { type: 'p', text: '**等可能**:几种结果中,每种出现的机会都一样。\n例:扔一个标准硬币,正面和反面各 1/2 可能。\n摇一个 6 面骰子,出现 1、2、3、4、5、6 每种各 1/6 可能。' },
    { type: 'p', text: '**怎么算可能性**:用分数。\nP(某结果) = **有利结果数 / 总结果数**。\n例:摇骰子,P(出现 5) = 1/6(只有"5"这一面是有利的,共 6 面)。' },
    { type: 'probabilityBagMini', title: '袋子里 2 红 3 蓝 5 绿', targetLabel: '抽到红球', fraction: '2/10 = 1/5', balls: [
      { label: '红', color: '#e74c3c', count: 2 },
      { label: '蓝', color: '#3498db', count: 3 },
      { label: '绿', color: '#2f7d4f', count: 5 },
    ] },
    { type: 'callout', text: '关键陷阱:**分母不要只数"特殊"的那部分,要数总数**。\n例:袋子里 2 红 3 蓝 5 球。P(抽到红) = 红球数 / 总球数 = 2/(2+3+5) = 2/10 = 1/5。\n别只想"红有 2 个" — 总数得包含所有球。' },
    { type: 'table', headers: ['情景', '有利结果数', '总数', '可能性'], rows: [
      ['扔硬币正面', '1', '2', '1/2'],
      ['骰子出 5', '1', '6', '1/6'],
      ['骰子出偶数', '3(2,4,6)', '6', '3/6 = 1/2'],
      ['袋子 2 红 3 蓝抽到红', '2', '5', '2/5'],
    ] },
  ],
  demo: {
    intro: '转一转下面这个转盘 — 4 个区颜色不同但面积一样大(等可能)。点"转 100 次"看每种颜色出现的次数。',
    widget: { kind: 'spinner', sectors: [
      { label: '红', color: '#e74c3c', weight: 1 },
      { label: '蓝', color: '#3498db', weight: 1 },
      { label: '绿', color: '#2ecc71', weight: 1 },
      { label: '黄', color: '#f1c40f', weight: 1 },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'choice', stem: '一个 6 面标准骰子,投一次,出现 3 的可能性是?',
      options: ['1/3', '1/6', '3/6', '1/2'], answerIndex: 1,
      explain: 'P = 1/6。"3"是 1 种结果,总共 6 种。' },
    { id: 'q2', level: 'base', kind: 'fill', stem: '扔一枚硬币,出现正面的可能性是 ＿＿ 分之 ＿＿',
      answer: '1/2', explain: '正面 1 种,总 2 种(正反),所以 1/2。' },
    { id: 'q3', level: 'base', kind: 'choice', stem: '袋子有 3 红 5 蓝 2 绿。抽一个球,P(红) = ?',
      options: ['1/3', '3/8', '3/10', '3/5'], answerIndex: 2,
      explain: '红 3 个,总 3+5+2=10。P(红) = 3/10。\n陷阱:不要写 3/5 — 那是"红 / 不红"的比,不是概率。' },
    { id: 'q4', level: 'base', kind: 'fill', stem: '一个 6 面骰子,P(出现偶数) = ＿＿ 分之 ＿＿(化简到最简)',
      answer: '1/2', explain: '偶数 = 2、4、6 共 3 个,总 6 个。P = 3/6 = 1/2。' },
    { id: 'q5', level: 'base', kind: 'truefalse', stem: '"扔硬币 10 次,正面一定出现 5 次。"对还是错?',
      answer: false,
      explain: '错!10 次硬币,**理论可能性**是各 5 次,但**实际**可能 4-6 都正常,也可能 3-7。\n下一节专门讲"实际频率"和"理论可能性"的关系。' },
    { id: 'q6', level: 'base', kind: 'choice', stem: '一个袋子全是红球,抽一个,P(红)=?',
      options: ['0', '1/2', '1', '不能算'], answerIndex: 2,
      explain: '全是红 → 抽中红是"必然事件",P=1(100% 一定出现)。' },
    { id: 'q7', level: 'plus', kind: 'fill', stem: '一个 8 面骰子(1-8),P(出现大于 5 的数) = ＿＿/＿＿',
      answer: '3/8', explain: '大于 5 = {6, 7, 8} 共 3 个,总 8 个。P = 3/8。' },
    { id: 'q8', level: 'plus', kind: 'choice', stem: '一个袋子里 6 红 4 蓝。摸一个红的可能性是?',
      options: ['6/4', '4/6', '6/10', '4/10'], answerIndex: 2,
      explain: '总 10 个,红 6 个,P(红) = 6/10 = 3/5。' },
    ],
  reflectPrompt: '今天最重要的一点是什么?说说看:"等可能"是什么意思?分数怎么算 — 分母是什么?',
};
