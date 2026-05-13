import type { Concept } from '../../lib/types';

export const conceptFairGame: Concept = {
  id: 'fair-game',
  title: '游戏公平不公平?',
  goal: '会判断一个游戏对参与者**公平不公平**:公平 ↔ **每个人获胜的可能性相等**。',
  scenario: {
    text:
      '小明跟小红玩这个游戏:摇一个 6 面骰子,出现 1-3 小明赢,出现 4-6 小红赢。\n' +
      '这个游戏公平吗?— 小明赢的可能性 P(小明) = 3/6 = 1/2;小红赢的可能性 P(小红) = 3/6 = 1/2。两人一样 → **公平**。\n' +
      '如果改成"出现 1-4 小明赢,5-6 小红赢" — 小明 4/6,小红 2/6,不平等 → **不公平**,对小红不利。',
  },
  explain: [
    { type: 'p', text: '**判定游戏公平的方法**:\n① 列出每个人获胜对应的"有利结果"\n② 算各自的可能性(分数)\n③ 比较 — 相等就公平,不等就不公平' },
    { type: 'frequencyBarsMini', title: '同一个骰子,分法不同,公平性不同', bars: [
      { label: '甲:1,2,3', value: 3, max: 6, color: 'var(--accent)', note: '3/6' },
      { label: '乙:4,5,6', value: 3, max: 6, color: '#3b7fb8', note: '3/6,公平' },
      { label: '丙:1,2,3,4', value: 4, max: 6, color: 'var(--warn)', note: '4/6,占优' },
    ] },
    { type: 'callout', text: '设计公平游戏的关键:**把所有可能结果分给参与者,分得尽量平均**。\n例:6 面骰子,2 人玩 — 各占 3 面就公平;3 人玩 — 各占 2 面就公平;4 人玩 — 不能平分 6 面,设计时要小心(可能要换工具或加规则)。' },
    { type: 'p', text: '反过来想:**如果一个游戏不公平,你能怎么改让它公平?**\n例:袋子 4 红 2 蓝,A 摸到红赢,B 摸到蓝赢 — 4/6 vs 2/6 不公平。让它公平的办法 — 改成 3 红 3 蓝;或者让 B 加一些规则(摸到蓝再多一分)。' },
  ],
  demo: {
    intro: '试试这个**不公平**的转盘 — 红扇区比其他大得多。转 100 次,看看红出现得多频繁。这就是不公平游戏的样子。',
    widget: { kind: 'spinner', sectors: [
      { label: '红(大区)', color: '#e74c3c', weight: 4 },
      { label: '蓝', color: '#3498db', weight: 1 },
      { label: '绿', color: '#2ecc71', weight: 1 },
    ] },
  },
  exercises: [
    { id: 'q1', level: 'base', kind: 'choice', stem: '摇 6 面骰子,出 1-3 A 赢,出 4-6 B 赢。游戏公平吗?',
      options: ['公平', '不公平,A 占优', '不公平,B 占优', '不能判断'],
      answerIndex: 0, explain: 'P(A) = 3/6 = 1/2,P(B) = 3/6 = 1/2 → 公平。' },
    { id: 'q2', level: 'base', kind: 'choice', stem: '袋子 4 红 2 蓝,摸到红 A 赢,摸到蓝 B 赢。公平吗?',
      options: ['公平', '不公平,A 占优(4/6 vs 2/6)', '不公平,B 占优', '说不准'],
      answerIndex: 1, explain: 'P(A) = 4/6 = 2/3,P(B) = 2/6 = 1/3。A 远占优 → 不公平。' },
    { id: 'q3', level: 'base', kind: 'truefalse', stem: '"游戏公平就是双方获胜次数完全相等。"对吗?',
      answer: false, explain: '错。公平指**可能性**(理论)相等,不是**实际次数**完全相等。实际次数会上下波动。' },
    { id: 'q4', level: 'base', kind: 'fill', stem: '6 面骰子游戏,3 个人玩,要公平。每个人应该分到 ＿＿ 个数字',
      answer: '2', explain: '6 ÷ 3 = 2,每人 2 个数字才公平。' },
    { id: 'q5', level: 'base', kind: 'choice', stem: '袋子 3 红 3 蓝,改成什么后变得对蓝不利?',
      options: ['再加 2 红', '再加 2 蓝', '拿掉 1 蓝改成 3 红 2 蓝', 'A 和 C 都让蓝更不利'],
      answerIndex: 3, explain: '加红或减蓝都让红比例增大、蓝比例减小,蓝更不利。' },
    { id: 'q6', level: 'base', kind: 'truefalse', stem: '"4 个人玩 6 面骰子游戏,不可能完全公平(因为 6 不能被 4 整除)。"对吗?',
      answer: true, explain: '对。6 ÷ 4 = 1.5,没法把 6 个数字平均分给 4 个人。要做公平游戏只能换工具(比如用 12 面骰子,每人 3 个数字)。' },
    { id: 'q7', level: 'plus', kind: 'fill', stem: '袋子里有 8 个球。要让 A 和 B 两人玩"摸球" 游戏公平,A 摸某种颜色赢、B 摸另一种颜色赢,两种球各 ＿＿ 个',
      answer: '4', explain: '总 8 个 ÷ 2 人 = 各 4 个 → 公平。' },
    { id: 'q8', level: 'plus', kind: 'choice', stem: '转盘 4 块:红占一半、蓝/绿/黄各占六分之一(1/6 各)。这个游戏对哪些人不公平?',
      options: [
        '只有红选手占优,蓝绿黄都吃亏',
        '蓝选手占优',
        '完全公平',
        '黄选手占优',
      ],
      answerIndex: 0,
      explain: '红 1/2 = 3/6,蓝 1/6,绿 1/6,黄 1/6。红比其他每个都大 3 倍,严重不公平。' },
    ],
  reflectPrompt: '今天最重要的一点是什么?说说看:怎么判断一个游戏公平?如果发现不公平,有什么办法改?',
};
