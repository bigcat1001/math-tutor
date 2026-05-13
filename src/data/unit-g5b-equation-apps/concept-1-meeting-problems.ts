import type { Concept } from '../../lib/types';

export const conceptMeetingProblems: Concept = {
  id: 'g5b-meeting-problems',
  title: '相遇问题',
  goal: '两人(车)相向而行，会列方程求相遇时间、相遇地点、或某人速度。',
  scenario: {
    text:
      '小红从家出发往学校走，小明从学校出发往小红家走；两人同时出发，小红走 4 km/h，小明走 1 km/h；两家相距 10 km。\n' +
      '两人面对面越走越近，走着走着就会碰上——这叫"相遇"。多久能见面呢？\n' +
      '这类"两人(或两车)朝对方方向走，最终碰面"的题目，就叫**相遇问题**。',
  },
  explain: [
    {
      type: 'p',
      text: '**相遇问题的核心等量关系：两人走的距离之和 = 总距离。**\n\n两人相向而行，各自走了一段，等走完各自那段后正好在某处碰面。小红走的路 + 小明走的路 = 两地之间的总距离。这就是所有相遇题的"骨架"——只要写下这句话，方程就列出来了。',
    },
    {
      type: 'journeyAnimator',
      mode: 'meeting',
      carA: { name: '小红', startX: 0, speed: 4, direction: 1 },
      carB: { name: '小明', startX: 10, speed: 1, direction: -1 },
      durationSec: 2,
      trackLength: 10,
      unit: 'km',
    },
    {
      type: 'callout',
      text: '设相遇时间为 x 小时（因为两人同时出发，相遇时各走了同样多的时间 x）。\n\n小红走了：4 × x = 4x（千米）\n小明走了：1 × x = x（千米）\n\n等量关系：小红走的 + 小明走的 = 总距离\n方程：4x + x = 10\n化简：5x = 10\n解：x = 2 小时\n\n验证：小红走 4 × 2 = 8 km，小明走 1 × 2 = 2 km，8 + 2 = 10 ✓',
    },
    {
      type: 'equationFlowMini',
      steps: [
        { label: '设', text: '相遇时间 x 小时' },
        { label: '列', text: '4x + x = 10' },
        { label: '化简', text: '5x = 10' },
        { label: '解', text: 'x = 2 小时' },
        { label: '验证', text: '8 + 2 = 10 ✓' },
      ],
    },
    {
      type: 'p',
      text: '**求出相遇时间后，还可以算"相遇地点"。**\n从小红出发的地方（家）算起：小红走了 4 × 2 = 8 km，所以相遇点在距小红家 8 km 处（也就是距小明家 2 km 处）。\n\n总结：时间 × 各自速度 = 各自走的距离；两段加起来 = 总距离。这个关系在相遇题里百用百灵。',
    },
  ],
  demo: {
    intro: '点"▶ 播放"，看小红和小明从两端出发相向而行，观察他们是在哪个位置相遇的。注意：小红速度 4 km/h，小明速度 1 km/h，速度快的走的路更长，相遇点更靠近小明那边。',
    widget: {
      kind: 'journeyAnimator',
      mode: 'meeting',
      carA: { name: '小红', startX: 0, speed: 4, direction: 1 },
      carB: { name: '小明', startX: 10, speed: 1, direction: -1 },
      durationSec: 2.5,
      trackLength: 10,
      unit: 'km',
    },
  },
  exercises: [
    {
      id: 'q1',
      level: 'base',
      kind: 'fill',
      stem: 'A 走 3 km/h，B 走 2 km/h，两人相向同时出发，两地相距 15 km。设相遇时间为 x 小时，解方程后 x = ＿＿ 小时。',
      answer: '3',
      explain: '等量关系：A 走的 + B 走的 = 总距离。\n方程：3x + 2x = 15 → 5x = 15 → x = 3 小时。\n验证：A 走 3×3=9 km，B 走 2×3=6 km，9+6=15 ✓',
    },
    {
      id: 'q2',
      level: 'base',
      kind: 'fill',
      stem: 'A 和 B 相向同时出发，相遇时走了 2 小时，A 走 50 km/h，B 走 30 km/h。两地相距 ＿＿ km。',
      answer: '160',
      explain: '两地距离 = A 走的 + B 走的 = 50×2 + 30×2 = 100 + 60 = 160 km。\n（或者设两地距离为 x，方程 x = (50+30)×2 = 160。）',
    },
    {
      id: 'q3',
      level: 'base',
      kind: 'choice',
      stem: '相遇问题的等量关系是？',
      options: ['A 走的路 + B 走的路 = 总距离', 'A 走的路 = B 走的路', 'A 走的路 - B 走的路 = 总距离', '以上都对'],
      answerIndex: 0,
      explain: '相向而行时，两人合力把总距离"走完"——你走一段我走一段，加起来恰好等于总距离，这才"见面"了。A=B 是追及问题的特殊情形；A-B=总距离没有意义。',
    },
    {
      id: 'q4',
      level: 'base',
      kind: 'fill',
      stem: '两人相向出发，相遇用了 4 小时，总距离 60 km，A 走 9 km/h。设 B 走 y km/h，解方程后 y = ＿＿ km/h。',
      answer: '6',
      explain: '方程：9×4 + y×4 = 60 → 36 + 4y = 60 → 4y = 24 → y = 6 km/h。\n验证：9×4 + 6×4 = 36 + 24 = 60 ✓',
    },
    {
      id: 'q5',
      level: 'base',
      kind: 'truefalse',
      stem: '"只要两人相向而行、不停下，就一定会相遇。"——对还是错？',
      answer: true,
      explain: '对！相向而行（面对面走）的两人，每过一秒"合计走的路"都在增加，总有一刻两人走过的路加起来等于总距离——那就是相遇的时刻。除非有人停下或折返，否则一定会碰面。',
    },
    {
      id: 'q6',
      level: 'base',
      kind: 'fill',
      stem: '两人面对面，总距离 24 km，A 走 4 km/h，B 走 8 km/h，同时出发。相遇时 A 走了多远（km）？＿＿',
      answer: '8',
      explain: '先求相遇时间：(4+8)×t = 24 → 12t = 24 → t = 2 小时。\n再求 A 走的路：4 × 2 = 8 km。\n验证：B 走 8×2 = 16 km，8+16 = 24 ✓',
    },
    {
      id: 'q7',
      level: 'plus',
      kind: 'choice',
      stem: '两人同时出发相向而行，相遇时 A 比 B 多走了 6 km，B 走了 3 km。两地总距离是多少 km？',
      options: ['9', '12', '15', '18'],
      answerIndex: 1,
      explain: 'B 走了 3 km，A 比 B 多走 6 km，所以 A 走了 3 + 6 = 9 km。\n总距离 = A 走的 + B 走的 = 9 + 3 = 12 km。\n（不需要知道时间和速度，只要套"A+B=总"就行。）',
    },
    {
      id: 'q8',
      level: 'plus',
      kind: 'fill',
      stem: '一艘船顺流速度 30 km/h，另一艘船逆流速度 20 km/h，两地相距 100 km，两船同时出发相向而行。几小时后相遇？＿＿ 小时。',
      answer: '2',
      explain: '两船相向，合速度 = 30 + 20 = 50 km/h。\n设相遇时间 x 小时：50x = 100 → x = 2 小时。\n注意：顺流和逆流是相对于水流方向，但两船面对面走，合速度直接相加即可。',
    },
  ],
  reflectPrompt: '相遇问题的等量关系是什么？为什么把 x 设为时间最方便——如果设 x 为某人走的距离，方程会怎么变？（试试看，哪种设法更简单？）',
};
