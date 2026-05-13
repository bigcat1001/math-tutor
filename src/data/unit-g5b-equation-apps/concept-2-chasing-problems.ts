import type { Concept } from '../../lib/types';

export const conceptChasingProblems: Concept = {
  id: 'g5b-chasing-problems',
  title: '追及问题',
  goal: '同方向但出发时间或速度不同，会列方程求追上的时间或距离。',
  scenario: {
    text:
      '爸爸 8 点出门散步，走 5 km/h；小明 8:30 出门追爸爸，走 7 km/h。\n' +
      '小明比爸爸晚出发 0.5 小时，等小明出门时爸爸已经走了 5 × 0.5 = 2.5 km。\n' +
      '两人同方向走，小明越追越近——这叫**追及问题**。小明几点能追上爸爸？',
  },
  explain: [
    {
      type: 'p',
      text: '**追及问题：同方向，慢的先走 或 快的后追。**\n\n核心等量关系：**(快者的速度 − 慢者的速度) × 追及时间 = 初始距离差**。\n\n也可以这样理解：追上的那一刻，两人走的总路程相等（快的多走的那段，正好补上了初始的差距）。这两种说法完全等价，选哪个都行。',
    },
    {
      type: 'journeyAnimator',
      mode: 'chasing',
      carA: { name: '爸爸', startX: 2.5, speed: 5, direction: 1 },
      carB: { name: '小明', startX: 0, speed: 7, direction: 1 },
      durationSec: 2,
      trackLength: 15,
    },
    {
      type: 'callout',
      text: '设追及时间为 x 小时（从小明出发起算）。\n\n小明走了：7 × x = 7x（km）\n爸爸继续走了：5 × x = 5x（km），但他已经在前面 2.5 km 处了。\n\n等量关系：小明走的 = 爸爸先走的 + 爸爸继续走的\n方程：7x = 2.5 + 5x\n化简：7x − 5x = 2.5 → 2x = 2.5 → x = 1.25 小时\n\n也可写成：(7 − 5) × x = 2.5 → 2x = 2.5 → x = 1.25 小时（相对速度 × 时间 = 距离差）',
    },
    {
      type: 'equationFlowMini',
      steps: [
        { label: '设', text: '追及时间 x 小时（从小明出发起算）' },
        { label: '小明走', text: '7x（km）' },
        { label: '爸爸位置', text: '已领先 2.5 km，再走 5x' },
        { label: '方程', text: '7x = 2.5 + 5x' },
        { label: '化简', text: '2x = 2.5' },
        { label: '解', text: 'x = 1.25 小时' },
      ],
    },
    {
      type: 'p',
      text: '求出追及时间后，还可以算**在哪里追上**：追上时小明走了 7 × 1.25 = 8.75 km，所以追上点在出发地前方 8.75 km 处。\n\n追上的时刻：8:30 + 1.25 小时 = 8:30 + 1 小时 15 分 = **9:45**。',
    },
  ],
  demo: {
    intro: '点"▶ 播放"，看爸爸（绿色，已在 2.5 km 处）和小明（蓝色，从 0 出发）同向行进，观察小明是在哪个位置追上爸爸的。注意：小明速度更快，差距会越来越小，最终追上。',
    widget: {
      kind: 'journeyAnimator',
      mode: 'chasing',
      carA: { name: '爸爸', startX: 2.5, speed: 5, direction: 1 },
      carB: { name: '小明', startX: 0, speed: 7, direction: 1 },
      durationSec: 2.5,
      trackLength: 15,
    },
  },
  exercises: [
    {
      id: 'q1',
      level: 'base',
      kind: 'fill',
      stem: '大车 60 km/h 先出发；1 小时后，小车以 80 km/h 同向追赶。设小车追了 x 小时追上，解方程后 x = ＿＿ 小时。',
      answer: '3',
      explain: '大车出发 1 小时，已领先 60 × 1 = 60 km。\n等量关系：(80 − 60) × x = 60 → 20x = 60 → x = 3 小时。\n验证：小车走 80 × 3 = 240 km；大车走 60 + 60 × 3 = 60 + 180 = 240 km ✓',
    },
    {
      id: 'q2',
      level: 'base',
      kind: 'fill',
      stem: 'A 走 4 km/h，早走 2 小时；B 走 6 km/h 同向追。设 B 追了 x 小时追上，x = ＿＿ 小时。',
      answer: '4',
      explain: 'A 领先：4 × 2 = 8 km。\n等量关系：(6 − 4) × x = 8 → 2x = 8 → x = 4 小时。\n验证：B 走 6 × 4 = 24 km；A 走 8 + 4 × 4 = 8 + 16 = 24 km ✓',
    },
    {
      id: 'q3',
      level: 'base',
      kind: 'choice',
      stem: '追及问题的等量关系核心是？',
      options: [
        '(快速度 − 慢速度) × 追及时间 = 初始距离差',
        '快速度 + 慢速度 = 总距离',
        '快者走的路 − 慢者走的路 = 追及时间',
      ],
      answerIndex: 0,
      explain: '两人同向，快的每小时比慢的多跑"速度差"那么多。用速度差×时间，正好把一开始的距离差追平——这就是追及的核心。选项 2 是相遇问题（相向）的逻辑，选项 3 单位不对。',
    },
    {
      id: 'q4',
      level: 'base',
      kind: 'fill',
      stem: 'A 跑 5 m/s，B 跑 9 m/s，A 领先 100 m，B 同向追 A。B 多少秒追上 A？＿＿ 秒。',
      answer: '25',
      explain: '等量关系：(9 − 5) × x = 100 → 4x = 100 → x = 25 秒。\n验证：B 走 9 × 25 = 225 m；A 走 100 + 5 × 25 = 100 + 125 = 225 m ✓',
    },
    {
      id: 'q5',
      level: 'base',
      kind: 'truefalse',
      stem: '"追及问题里，两人（或两车）方向必须相同。"——对还是错？',
      answer: true,
      explain: '对！追及问题的定义就是同向运动，一快一慢（或一先一后），快的追慢的。如果方向相反，那就是相遇问题了。方向相同 + 速度不等，才会发生"追及"。',
    },
    {
      id: 'q6',
      level: 'base',
      kind: 'fill',
      stem: 'A 比 B 早走 1 小时，A 走 6 km/h，B 走 8 km/h 同向追 A。设 B 追了 x 小时追上，x = ＿＿ 小时。',
      answer: '3',
      explain: 'A 领先：6 × 1 = 6 km。\n等量关系：(8 − 6) × x = 6 → 2x = 6 → x = 3 小时。\n验证：B 走 8 × 3 = 24 km；A 走 6 + 6 × 3 = 6 + 18 = 24 km ✓',
    },
    {
      id: 'q7',
      level: 'plus',
      kind: 'choice',
      stem: 'A 走 6 km/h，B 走 4 km/h，A 在 B 后面 12 km 同向追 B。A 几小时追上 B？',
      options: ['2 小时', '3 小时', '4 小时', '6 小时'],
      answerIndex: 3,
      explain: 'A 追 B：A 在后，B 在前，A 速度更快。A 领先差 = 12 km（B 领先 A 12 km）。\n等量关系：(6 − 4) × x = 12 → 2x = 12 → x = 6 小时。\n验证：A 走 6 × 6 = 36 km；B 走 12 + 4 × 6 = 12 + 24 = 36 km ✓',
    },
    {
      id: 'q8',
      level: 'plus',
      kind: 'fill',
      stem: '公交车 30 km/h，8:00 离站；出租车 60 km/h，8:15 从同站同向出发追公交。出租车几点追上公交？填"X:XX"格式。',
      answer: '8:30',
      explain: '8:15 时，公交已走 15 分钟 = 1/4 小时，领先 30 × 1/4 = 7.5 km。\n设出租车追了 x 小时：(60 − 30) × x = 7.5 → 30x = 7.5 → x = 0.25 小时 = 15 分钟。\n追上时刻：8:15 + 15 分 = 8:30。\n验证：出租车走 60 × 0.25 = 15 km；公交走 7.5 + 30 × 0.25 = 7.5 + 7.5 = 15 km ✓',
    },
  ],
  reflectPrompt: '追及问题和相遇问题在等量关系上有什么不同？（提示：一个用"加"，一个用"减"——为什么？）',
};
